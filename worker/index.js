import { parsePage } from './parse.js';
import { parseSchedule, mergeSchedule, scheduleFromGames } from './schedule.js';

const SOURCE = 'https://www.hockeywinnipeg.ca/a2-u15-nbc';
const SCHEDULE_SOURCE = 'https://www.hockeywinnipeg.ca/a-male-team-schedules';
const KV_KEY = 'data';

async function fetchPage(url) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'u15-a2-nbc-static-site (parent-run mirror; refreshes every 3 hours)',
      Accept: 'text/html',
    },
  });
  if (!res.ok) throw new Error(`${url} returned HTTP ${res.status}`);
  return res.text();
}

async function refresh(env) {
  const [resultsPage, schedulePage] = await Promise.allSettled([fetchPage(SOURCE), fetchPage(SCHEDULE_SOURCE)]);
  if (resultsPage.status === 'rejected') throw resultsPage.reason;

  const data = parsePage(resultsPage.value); // throws if the page looks wrong

  // The schedule only adds upcoming games. If it fails, reuse the upcoming games from the last good refresh
  // so standings and scores still update.
  let schedule;
  try {
    if (schedulePage.status === 'rejected') throw schedulePage.reason;
    schedule = parseSchedule(schedulePage.value);
  } catch (e) {
    const previous = JSON.parse((await env.DATA.get(KV_KEY)) || '{"games":[]}');
    schedule = scheduleFromGames(previous.games || []);
    data.warnings.push(`Schedule not updated: ${e.message}`);
  }
  data.games = mergeSchedule(data.games, schedule);

  const known = new Set(data.standings.map((s) => s.team));
  for (const g of data.games) {
    for (const name of [g.home, g.visitor]) {
      if (!known.has(name)) data.warnings.push(`Team "${name}" is in the games but not in standings`);
    }
  }
  data.warnings = [...new Set(data.warnings)];

  data.updated = new Date().toISOString();
  data.source = SOURCE;
  data.schedule_source = SCHEDULE_SOURCE;
  // Only reached when the results page parsed, so a bad scrape never overwrites good data.
  await env.DATA.put(KV_KEY, JSON.stringify(data));
  return {
    teams: data.standings.length,
    games: data.games.length,
    unplayed: data.games.filter((g) => !g.played).length,
    warnings: data.warnings,
  };
}

export default {
  // Cron trigger (see wrangler.toml): every 3 hours.
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(
      refresh(env).then(
        (r) => console.log('refresh ok', JSON.stringify(r)),
        (e) => console.error('refresh failed:', e.message),
      ),
    );
  },

  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/data.json') {
      const stored = await env.DATA.get(KV_KEY);
      if (stored) {
        return new Response(stored, {
          headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=300' },
        });
      }
      return env.ASSETS.fetch(request); // first deploy: fall back to the bundled seed data
    }

    // Manual refresh: /refresh?key=<REFRESH_KEY secret>. Disabled unless the secret is set.
    if (url.pathname === '/refresh') {
      if (!env.REFRESH_KEY || url.searchParams.get('key') !== env.REFRESH_KEY) {
        return new Response('Not found', { status: 404 });
      }
      try {
        return Response.json({ ok: true, ...(await refresh(env)) });
      } catch (e) {
        return Response.json({ ok: false, error: e.message }, { status: 502 });
      }
    }

    return env.ASSETS.fetch(request);
  },
};
