# Hockey Winnipeg standings mobile site

A simple, phone-friendly view of Hockey Winnipeg standings and game results for every A division (U9 to U18,
male and female), with a division picker and a team picker. Built with React + Vite, hosted on Cloudflare.
Unofficial and parent-run.

## What's on the site

- **Team summary:** record, place ("4th place of 11 teams"), points, GP, GF, GA, last 5 results and streak.
- **Games tab:**
  - **Upcoming:** the next game, with the rest behind "Show N more". Each game shows the opponent's record,
    streak and GF/GA; GF/GA is hidden on very narrow phones.
  - **Waiting on score:** games that have started but have no score posted yet.
  - **Results:** win/loss/tie badges with scores.
- **Standings tab:** the full table in Hockey Winnipeg's order, plus a calculated points percentage (P%).
  - Tap a column heading to sort by it; tap # to go back to the published order.
  - OTL appears only once some team has an overtime loss.
  - Tap a team to see its games.
- On phones "Winterhawks" is shortened to "WH".
- Every division and team has its own address to bookmark or share, e.g. `/u15-a2-nbc/winterhawks-white`.
  Back and Forward step through what you picked. The device also remembers the last division, and each
  division its last team.
- Divisions where Hockey Winnipeg posts standings but no scores say so instead of listing unscored games.

## Project layout

```
index.html                 Page shell (title, icons). Vite builds the app into it.
src/
  main.jsx                 Starts React and loads the two stylesheets.
  App.jsx                  Header + loading/error states + footer.
  styles/
    theme.css              ALL colours and sizes (change the look here).
    app.css                Layout and component styles (uses the names from theme.css).
  components/              Small pieces of the page, one job each:
    Dashboard.jsx            picks the team, holds the Games/Standings tab
    Header.jsx  Footer.jsx  StaleBanner.jsx
    LeaguePicker.jsx  TeamPicker.jsx  TeamSummary.jsx  Tabs.jsx
    GamesView.jsx  GameList.jsx  GameRow.jsx
    StandingsTable.jsx
    TeamName.jsx             team name with its phone short name
  hooks/
    useJson.js             Loads /leagues.json and the chosen division's /data/<id>.json.
    useRoute.js            Reads and changes the address (/division/team), including Back/Forward.
    storage.js             Remembers the last division and team on this device.
  lib/                     Plain functions with tests (no React):
    constants.js           Short names, UTC-5 offset, stale-data limit, data addresses.
    leagues.js             Which division to show, grouping by age for the picker.
    route.js               Addresses: /u15-a2-nbc/winterhawks-white <-> division and team.
    format.js              Dates and times.
    games.js               Splits games into upcoming / waiting / results; win/loss from a team's view.
    standings.js           Column sorting, P%, record text ("5-0-0").
    teams.js               Team list, short names, which team to show first.
public/                    Copied as-is: leagues.json + data/*.json (seed data), icons, manifest.
scripts/seed.mjs           Rebuilds the seed data from the live site (npm run seed).
worker/
  index.js                 Cloudflare Worker: starts a refresh every 3 hours, runs queued jobs, serves the data.
  refresh.js               The refresh jobs (one for the division lists + schedule, one per division).
  divisions.js             Reads Hockey Winnipeg's lists of divisions.
  parse.js                 Reads a division's standings/results page into JSON.
  schedule.js              Reads the schedule page and adds upcoming games.
test/                      Tests for the helpers, parsers, merge and refresh jobs.
wrangler.toml              Cloudflare config for the live site (cron, queue, KV storage, static files from dist/).
wrangler.multi.toml        Same, for the separate multi-division deployment.
```

Common edits:

- **Colours, corner roundness, page width:** `src/styles/theme.css`
- **Short names for phones ("WH"), how many upcoming games show, "stale data" warning time:**
  `src/lib/constants.js`
- **Header text:** `src/components/Header.jsx`

## How the data stays fresh

- Every 3 hours (00:00, 03:00 … 21:00 UTC) the Worker's cron starts a refresh. The work is split into small jobs
  that go through a Cloudflare Queue, one at a time, so each stays inside the free plan's CPU limit:
  - first, the two division lists and https://www.hockeywinnipeg.ca/a-male-team-schedules (upcoming games)
  - then one job per division, 10 seconds apart, each reading that division's standings/results page
    (`worker/parse.js`). A full refresh takes about 5 minutes.

  Results go into Workers KV and are served as `/leagues.json` and `/data/<division>.json`.
- If a division's page changes shape or can't be fetched, the parser throws and that division's **previous good
  data is kept**. If only the schedule page fails, scores still update and the previous upcoming games are kept.
  The site shows a warning banner if the data is more than 24 hours old.
- Female divisions have no upcoming games beyond what their results pages list: the female schedule page loads
  its table with JavaScript.
- `public/leagues.json` and `public/data/` are seed data (Dec 6, 2026), used until the refreshes run.

## Run it on your computer

You need Node 20.19+ (or 22.12+).

```bash
npm install
npm run dev      # local site with live reload (uses public/data.json)
npm test         # helper and parser tests
npm run build    # builds the site into dist/
```

## Deploy the multi-division version separately

`wrangler.multi.toml` deploys this version as its own Worker (`winterhawks-standings-multi`) with its own
storage and queue, on a workers.dev address, so the live site is untouched. Once:

```bash
npx wrangler kv namespace create DATA_MULTI
```

```bash
npx wrangler queues create winterhawks-standings-multi-jobs
```

Copy the `id` the first command prints into `wrangler.multi.toml` (replacing `REPLACE_WITH_NEW_KV_ID`), then:

```bash
npm run deploy:multi
```

Wrangler prints the address. Seed data shows until the first refresh at the next 3-hour mark. To start one
now, set `REFRESH_KEY` with `npx wrangler secret put REFRESH_KEY --config wrangler.multi.toml` and open
`…/refresh?key=<key>&league=all` (runs in the background for about 5 minutes; watch with
`npx wrangler tail --config wrangler.multi.toml`), or `&league=u15-a2-nbc` to refresh one division and see the
result.

When this replaces the live site, the live Worker needs its own queue first:
`npx wrangler queues create winterhawks-u15-a2-nbc-jobs`.

## Deploy

The site is live at https://winterhawks.chrispappas.dev (Cloudflare Worker `winterhawks-u15-a2-nbc`).
Code lives at https://github.com/chrispappas/winterhawks-standings.

**Pushing to `main` deploys automatically.** GitHub Actions (`.github/workflows/deploy.yml`) runs the tests and
build on every push and pull request, and when `main` passes it runs `npm run deploy`. Watch runs in the repo's
Actions tab. It needs two repository secrets (Settings > Secrets and variables > Actions):

- `CLOUDFLARE_ACCOUNT_ID`: shown by `npx wrangler whoami`.
- `CLOUDFLARE_API_TOKEN`: create at https://dash.cloudflare.com/profile/api-tokens with the
  **Edit Cloudflare Workers** template (limit it to your account and zone).

To deploy by hand from your computer instead:

```bash
npx wrangler login   # once per computer
npm run deploy       # builds the site into dist/, then uploads it with the Worker
```

To try the Worker locally first (serves dist/ and /data.json through the Worker, using local KV storage):

```bash
npm run build
npx wrangler dev
```

### Starting over on a new Cloudflare account

```bash
npx wrangler login
npx wrangler kv namespace create DATA
```

Copy the `id` that last command prints into `wrangler.toml` (`[[kv_namespaces]]`), change or remove the
`routes` custom domain, then `npm run deploy`.

## Check the refresh

```bash
npx wrangler secret put REFRESH_KEY      # pick any long random string
```

Then open `https://winterhawks.chrispappas.dev/refresh?key=<that string>&league=u15-a2-nbc`. You should see
`{"ok":true,"job":"u15-a2-nbc","teams":11,"games":55,"unplayed":21,...}` (counts change through the season).
`league=directory` checks the division lists and schedule page instead. If you see `ok:false`, the error says
what the parser didn't like (for example, a table it couldn't find or a bot-block response).
To watch scheduled runs: `npx wrangler tail`. Without `REFRESH_KEY` set, `/refresh` does not exist.

The parsers are tested against saved copies of the real pages (`test/live-page.html` and
`test/schedule-page.html`). If a site changes and refreshes start failing (`/refresh` shows the error, and a
schedule problem shows up in `warnings`), save a new copy and update the tests.

## Notes

- Standings order is exactly as Hockey Winnipeg publishes it (it looks like points, then fewest goals against).
- A game whose start time has passed but has no score shows under "Waiting on score".
- Times are shown as published (Winnipeg time). Manitoba is treated as UTC-5 all year (no daylight saving),
  using a fixed offset in `src/lib/constants.js` rather than the device's time zone data.
- Light mode only, by design.
