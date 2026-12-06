# Winterhawks U15 A2 NBC mobile site

A simple, phone-friendly view of the Hockey Winnipeg U15 A2 NBC standings and game results,
with a team picker (defaults to Winterhawks White). Built with React + Vite, hosted on Cloudflare.
Unofficial and parent-run.

## What's on the site

- **Team summary:** record, place ("4th place of 11 teams"), points, GP, GF, GA, last-five form and streak.
- **Games tab:**
  - **Upcoming:** the next game, with the rest behind "Show N more". Each game shows the opponent's record,
    streak and GF/GA; GF/GA is hidden on very narrow phones.
  - **Waiting on score:** games that have started but have no score posted yet.
  - **Results:** win/loss/tie badges with scores.
- **Standings tab:** the full table in Hockey Winnipeg's order, plus a calculated points percentage (P%).
  - Tap a column heading to sort by it; tap # to go back to the published order.
  - OTL appears only once some team has an overtime loss.
  - Winterhawks White has the logo beside its name.
  - Tap a team to see its games.
- On phones "Winterhawks" is shortened to "WH". The chosen team is kept in the link (`#team=Kings`) and on the
  device.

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
    TeamPicker.jsx  TeamSummary.jsx  Tabs.jsx
    GamesView.jsx  GameList.jsx  GameRow.jsx
    StandingsTable.jsx
    TeamName.jsx             team name with optional logo and phone short name
  hooks/
    useLeagueData.js       Loads /data.json.
    useSelectedTeam.js     Remembers the chosen team (link + this device).
  lib/                     Plain functions with tests (no React):
    constants.js           Default team, our team, short names, UTC-5 offset, stale-data limit, source URL.
    format.js              Dates and times.
    games.js               Splits games into upcoming / waiting / results; win/loss from a team's view.
    standings.js           Column sorting, P%, record text ("5-0-0").
    teams.js               Team list, short names, which team to show first.
public/                    Copied as-is: data.json (seed data), logo, icons, manifest.
worker/
  index.js                 Cloudflare Worker: refreshes data every 3 hours, serves /data.json.
  parse.js                 Reads the Hockey Winnipeg standings/results page into JSON.
  schedule.js              Reads the schedule page and adds upcoming games.
test/                      Tests for the helpers, both parsers and the merge.
wrangler.toml              Cloudflare config (cron schedule, KV storage, static files from dist/).
```

Common edits:

- **Colours, corner roundness, page width:** `src/styles/theme.css`
- **Default team, "our team" (logo in standings), short names for phones ("WH"), how many upcoming games
  show, "stale data" warning time:** `src/lib/constants.js`
- **Header text:** `src/components/Header.jsx`

## How the data stays fresh

- The Worker runs on a cron every 3 hours (00:00, 03:00, 06:00 … 21:00 UTC) and fetches two pages:
  - https://www.hockeywinnipeg.ca/a2-u15-nbc for standings and scores (`worker/parse.js`)
  - https://www.hockeywinnipeg.ca/a-male-team-schedules for upcoming games (`worker/schedule.js`)

  It stores the combined result in Workers KV. `/data.json` is served from KV.
- If the standings/results page changes shape or can't be fetched, the parser throws and the **previous good data
  is kept**. If only the schedule page fails, scores still update and the previous upcoming games are kept.
  The site shows a warning banner if the data is more than 24 hours old.
- `public/data.json` is seed data (from Dec 6, 2026), used until the first scheduled refresh succeeds.

## Run it on your computer

You need Node 20.19+ (or 22.12+).

```bash
npm install
npm run dev      # local site with live reload (uses public/data.json)
npm test         # helper and parser tests
npm run build    # builds the site into dist/
```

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

Then open `https://winterhawks.chrispappas.dev/refresh?key=<that string>`. You should see
`{"ok":true,"teams":11,"games":55,"unplayed":21,...}` (counts grow as games are added). If you see `ok:false`, the error says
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
