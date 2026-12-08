import { CYCLE_HOURS, DIRECTORY, divisionMessages, runJob } from './refresh.js';

const DEFAULT_LEAGUE = 'u15-a2-nbc'; // what the old /data.json address serves

async function fetchPage(url) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': `wpghockey-standings (parent-run mirror; reads each page at most once every ${CYCLE_HOURS === 1 ? 'hour' : `${CYCLE_HOURS} hours`}, daytime only)`,
      Accept: 'text/html',
    },
  });
  if (!res.ok) throw new Error(`${url} returned HTTP ${res.status}`);
  return res.text();
}

// Before the first refresh has stored something, fall back to the seed files bundled in dist/.
const SEED = { index: '/leagues.json' };
const seedPath = (key) => SEED[key] || (key.startsWith('div:') ? `/data/${key.slice(4)}.json` : null);

function kvStore(env) {
  return {
    async get(key) {
      const stored = await env.DATA.get(key);
      if (stored !== null || !seedPath(key)) return stored;
      const res = await env.ASSETS.fetch(new Request(`https://assets.local${seedPath(key)}`));
      // A missing file comes back as the app's index.html (single-page-application mode), so check it's JSON.
      return res.ok && res.headers.get('content-type')?.includes('json') ? res.text() : null;
    },
    put: (key, value) => env.DATA.put(key, value),
  };
}

const json = (body) =>
  new Response(body, {
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=300' },
  });

// LEAGUES (a wrangler.toml var, e.g. "u15-a2-nbc") limits a site to some divisions; unset means all.
const onlyLeagues = (env) => (env.LEAGUES ? env.LEAGUES.split(',').map((s) => s.trim()).filter(Boolean) : null);

/** Runs one job, never throwing. After the directory job, queues every division's job. */
async function run(job, env, { queueDivisions = true } = {}) {
  const store = kvStore(env);
  let result;
  try {
    result = { ok: true, ...(await runJob(job, { store, fetchPage, only: onlyLeagues(env) })) };
  } catch (e) {
    result = { ok: false, job, error: e.message };
  }
  if (job === DIRECTORY && queueDivisions) {
    // Even if the directory job failed, the last good division list is still worth refreshing.
    const messages = divisionMessages(JSON.parse((await store.get('index')) || 'null'));
    for (let i = 0; i < messages.length; i += 100) await env.JOBS.sendBatch(messages.slice(i, i + 100)); // 100 per batch max
    result.queued = messages.length;
  }
  return result;
}

const log = (r) => (r.ok ? console.log('refresh ok', JSON.stringify(r)) : console.error(`refresh ${r.job} failed:`, r.error));

export default {
  // Cron trigger (see wrangler.toml): every hour from 7am to 1am Winnipeg time, start a refresh cycle.
  async scheduled(_event, env) {
    await env.JOBS.send({ job: DIRECTORY });
  },

  // Queue consumer: one message (one job) per invocation, so each job gets its own CPU budget.
  // Failures are logged, not retried: the next cycle tries again.
  async queue(batch, env) {
    for (const message of batch.messages) {
      log(await run(message.body.job, env));
      message.ack();
    }
  },

  async fetch(request, env) {
    const url = new URL(request.url);
    const store = kvStore(env);

    if (url.pathname === '/leagues.json') {
      const index = await store.get('index');
      return index ? json(index) : new Response('Not found', { status: 404 });
    }

    const data = /^\/data\/([a-z0-9-]+)\.json$/.exec(url.pathname);
    if (data || url.pathname === '/data.json') {
      const stored = await store.get(`div:${data ? data[1] : DEFAULT_LEAGUE}`);
      return stored ? json(stored) : new Response('Not found', { status: 404 });
    }

    // Manual refresh: /refresh?key=<REFRESH_KEY secret>&league=<id | directory | all>. Disabled unless the
    // secret is set. An id or "directory" runs that one job now and shows the result; "all" starts a full
    // cycle through the queue, the same as the cron (results in `wrangler tail`).
    if (url.pathname === '/refresh') {
      if (!env.REFRESH_KEY || url.searchParams.get('key') !== env.REFRESH_KEY) {
        return new Response('Not found', { status: 404 });
      }
      const league = url.searchParams.get('league') || DIRECTORY;
      if (league === 'all') {
        await env.JOBS.send({ job: DIRECTORY });
        return Response.json({ ok: true, queued: DIRECTORY });
      }
      const result = await run(league, env, { queueDivisions: false });
      return Response.json(result, { status: result.ok ? 200 : 502 });
    }

    return env.ASSETS.fetch(request);
  },
};
