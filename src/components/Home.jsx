import { AUTHOR, REPO_URL, SOURCE_URL } from '../lib/constants.js';
import { groupLeagues } from '../lib/leagues.js';
import { buildPath } from '../lib/route.js';
import NavLink from './NavLink.jsx';

const SCHEDULE_URL = 'https://www.hockeywinnipeg.ca/a-male-team-schedules';
const WINTERHAWKS_URL = 'https://winterhawks.wpghockey.ca';

/**
 * The home page at / (sites with `home: true`): what the site is, where the data comes from, who made it, and
 * a link to every division. `lastLeague` (remembered on this device) gets a "pick up where you left off" link.
 */
export default function Home({ leagues, lastLeague, navigate }) {
  return (
    <div className="home">
      <section className="card">
        <p className="home-lead">
          Standings, scores and upcoming games for every A division in Hockey Winnipeg, U9 to U18, male and female.
          Made to be quick to check on a phone at the rink.
        </p>
        {lastLeague && (
          <NavLink className="resume" to={buildPath(lastLeague.id)} navigate={navigate}>
            Back to {lastLeague.name} <span aria-hidden="true">→</span>
          </NavLink>
        )}
      </section>

      <h2>Pick a division</h2>
      <section className="card divisions">
        {leagues ? (
          groupLeagues(leagues).map((group) => (
            <div className="division-group" key={group.label}>
              <span className="division-age">{group.label}</span>
              <div className="division-links">
                {group.leagues.map((league) => (
                  <NavLink key={league.id} to={buildPath(league.id)} navigate={navigate}>
                    {league.name.replace(/^U\d+\s*/i, '')}
                  </NavLink>
                ))}
              </div>
            </div>
          ))
        ) : (
          <p className="note">Loading divisions…</p>
        )}
      </section>

      <h2>What this is</h2>
      <section className="card prose">
        <p>
          An unofficial, parent-run view of Hockey Winnipeg’s standings and results. Pick a division and a team to
          see its record, place, last five games and streak, the next game (with the other team’s record), recent
          scores, and the full standings, which you can sort by any column.
        </p>
        <p>
          Every team has its own address, like <code>wpghockey.ca/u15-a2-nbc/winterhawks-white</code>, so you can
          bookmark it or send it to the rest of the team. Your phone also remembers the last division and team you
          looked at.
        </p>
      </section>

      <h2>Where the data comes from</h2>
      <section className="card prose">
        <p>
          Everything comes from the public pages on the <a href={SOURCE_URL}>Hockey Winnipeg website</a>: each
          division’s standings and results page, and the <a href={SCHEDULE_URL}>A male team schedule page</a> for
          upcoming games. Nothing is typed in by hand.
        </p>
        <p>
          Every 3 hours the site reads each of those pages once, a few seconds apart so it doesn’t load down their
          server, and saves a copy. That copy is what you see here, so a score or correction posted on Hockey
          Winnipeg shows up within 3 hours. If a page can’t be read, the last good copy stays up, and a warning
          appears if the data is more than a day old.
        </p>
        <p>
          Hockey Winnipeg’s site is the official record; check there for game changes. A few divisions don’t post
          scores, and female divisions only show the games listed on their results pages (their schedule page
          can’t be read the same way).
        </p>
      </section>

      <h2>About me</h2>
      <section className="card prose">
        <p>
          I’m {AUTHOR}, a hockey parent in Winnipeg. My kid plays U15 A2 for the Winterhawks, and I wanted a faster
          way to check scores and standings from my phone. It started as a page for our team’s division (
          <a href={WINTERHAWKS_URL}>winterhawks.wpghockey.ca</a>) and grew to cover every A division, so other
          families could use it too.
        </p>
      </section>

      <h2>How it was built</h2>
      <section className="card prose">
        <p>
          I built this with Claude, Anthropic’s AI assistant, working in Claude Code. I decided what it should show,
          how it should look and how often it should check for updates; Claude wrote the code and the tests, checked
          them against saved copies of the real Hockey Winnipeg pages, and walked me through setting it up.
        </p>
        <p>
          It’s a small React app hosted on Cloudflare. A Cloudflare Worker reads the Hockey Winnipeg pages on a
          schedule, turns the tables into data and stores it; the pages you see just display that data. It all
          runs on Cloudflare’s free plan.
        </p>
        <p>
          The code is open: <a href={REPO_URL}>see it on GitHub</a>. Spotted something wrong? Open an issue there.
        </p>
      </section>
    </div>
  );
}
