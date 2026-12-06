# Winterhawks U15 A2 NBC standings site

Unofficial, mobile-first mirror of the standings and game results at
https://www.hockeywinnipeg.ca/a2-u15-nbc, plus upcoming games from
https://www.hockeywinnipeg.ca/a-male-team-schedules, for the whole division (11 teams), with a team picker that defaults to
**Winterhawks White**. React 19 + Vite, served by a Cloudflare Worker that scrapes the source on a cron into
Workers KV. Live at https://winterhawks.chrispappas.dev (Worker `winterhawks-u15-a2-nbc`).

`README.md` has the file tree, commands, deploy and refresh-check steps.

## The user

A parent of a Winterhawks White player, not a full-time developer. Give step-by-step instructions, keep tooling
light, and favour maintainable code. The user deploys (`npm run deploy`) from their own Cloudflare account.

## Decisions (keep them)

- **Light mode only**, permanently (`color-scheme: light`, no dark styles).
- **Navy header** with the Winterhawks logo and a red stripe under it. Brand colours from the logo: red `#DF262A`,
  navy `#295882`, black `#201E1F`, white.
- **CSS in separate files.** `src/styles/theme.css` holds every colour and size as a variable; `app.css` only
  uses those. `--radius-control` (12px) for picker and tab bar, `--radius` (14px) for cards, lists, table.
- **Refresh every 3 hours** (`0 */3 * * *` UTC), the user's choice. It's kept modest to be polite to the source,
  and the Worker sends an honest User-Agent. Ask before making it more frequent. The interval also appears in the
  footer text, the User-Agent and the README: keep them in step.
- **Keep last good data.** The parser throws on anything unexpected; the Worker writes KV only after a
  successful parse. The client shows a stale banner after 24 h (`STALE_AFTER_HOURS`) instead of the Worker
  serving errors.
- **Trust the site's standings order** instead of re-sorting (it is consistent with points, then fewest goals
  against, not goal difference).
- **Manitoba is permanently UTC-5, no daylight saving** (user, Dec 2026). Use the fixed `UTC_OFFSET_HOURS` in
  `src/lib/constants.js`, not `Intl`/`America/Winnipeg`: older tz data still has a UTC-6 winter. Functions
  in `src/lib/` take `now` as an argument so they stay testable.
- Team selection: `#team=Name` in the URL, then the team saved in `localStorage`, then Winterhawks White, then the
  first alphabetically. Case-insensitive.
- A game with no score whose start time has passed shows under "Waiting on score", not "Upcoming".
- **Our team stands out** (the site is shared with other parents): `OUR_TEAM` gets the small logo in the
  standings. Team names go through `TeamName.jsx`, which swaps in short names (`SHORT_NAME_RULES`,
  "Winterhawks" -> "WH") at 480px and below via CSS. The team picker always shows full names.
- Only the next upcoming game shows; the rest sit behind "Show N more" (`UPCOMING_SHOWN`).
- Upcoming games show the opponent's record (W-L-T, `formatRecord`) and streak on the right, plus GF/GA on a
  second line, which is hidden at 360px and below because it pushes opponent names onto two lines.
- Standings columns sort by tapping the heading (`src/lib/standings.js`). First tap shows the best teams first
  (most W/PTS/GF, fewest L/GA); ties keep the site's order; "#" is always the published place, and tapping it
  restores the site's order. The arrow sits under the label so it never widens a column.
- P% (points percentage) is calculated, not scraped: PTS / (2 × GP), shown hockey-style (".833").
- Footer says "Unofficial, parent-run site" and links to the source page; a second line credits `AUTHOR` "with Claude" and
  links `REPO_URL` (both in `constants.js`).
- Template-literal text in JSX (`{`${a} · ${b}`}`) in `GameRow`, `TeamSummary` and `Footer` is deliberate: it
  kept the React port pixel-identical to the earlier single-file version.

## Source page facts

### Results page (`worker/parse.js`)

The page is WordPress; both tables are in the raw HTML (no JavaScript loading). Cloudflare Workers can fetch it.
The "captcha" text in the HTML is the theme's privacy settings, not a challenge.

- `worker/parse.js` finds tables **by header names**, not position. Standings use Team, GP, Wins, Loss, Ties,
  OTL, Points, GF, GA, Streak (the table has many more columns).
- Game Results has **two columns both named "Score"**; that is how it is told apart from the "Missing Scores"
  table (`Score1`/`Score2`). The "Standing List" table (links to other divisions) is ignored too.
- `Time` has no AM/PM ("7:30"), so dates come from `GameDateTime` (`d/m/yyyy H:mm`, 24-hour). `datetime` in
  `/data.json` is Winnipeg wall-clock time with no zone suffix.
- Blank scores mean unplayed or unscored; `played` = both scores numeric.
- Points = 2 per win + 1 per tie (verified against every team). OTL has always been 0, so how overtime and
  shootout results are scored is unknown. The standings table shows OTL only once a team has a non-zero value.
- The results table also has a per-game OTL column, blank for every game so far (format unknown). The parser keeps
  any non-empty value as `otl` on that game; nothing displays it yet.

### Schedule page (`worker/schedule.js`)

- A Ninja Tables page (~1 MB) that renders **every division's** schedule into one table in the raw HTML. The
  "Select Division" dropdown and CSV button only filter/export in the browser; there's nothing to call.
- Rows are narrowed to our division by string search before parsing: parsing all ~3,400 rows costs ~20 ms of
  CPU, too close to the Workers free-plan 10 ms limit.
- Filter on the exact division `U15 A2 - NBC`. The body-contact `U15 A2` division has its own
  "Winterhawks White" (a different team).
- Each game is listed twice (once per team); deduplicated on time + home + visitor.
- Rows with an empty Visitor and Arena "Unavail Start"/"Unavail End" are team availability blocks, not games.
- `Time` has no AM/PM unless morning: "7:30" = 7:30 PM, "9:25AM" = 9:25 AM, "12:50" = 12:50 PM. Verified
  against all 36 games that are also on the results page.
- Comment column occasionally says things like "Rink Change"; kept as `comment` on schedule-only games, not shown.

### Merging

- The results page is the source of truth for any game it lists (matched on date + home + visitor; the schedule
  agreed on time and arena for all 36). Schedule games it lacks are added unplayed, with ids starting `s-` and
  `game_no: null`.
- If the schedule page fails, the Worker reuses the `s-` games from the last stored data and adds a warning;
  standings and scores still update. If the results page fails, nothing is written.

## Tests

`npm test` covers the `src/lib/` helpers, both parsers and the merge, using saved copies of the real pages
(Dec 6, 2026): `test/live-page.html` (results page, scripts and styles stripped) and `test/schedule-page.html`
(schedule table only, our division plus a few look-alike rows). If a site changes shape, save a fresh copy, then
fix the parser and its test together.

`public/data.json` is the seed served until the first KV refresh, and the test reference: its numeric-id games
must equal the parsed results page, and its `s-` games are the merged schedule. The lib tests assert on its
contents, so regenerating it means updating them.

To exercise the Worker locally: `npm run build`, then
`npx wrangler dev --local --test-scheduled --var REFRESH_KEY:testkey`; hit `/refresh?key=testkey` and
`/__scheduled?cron=0+*/3+*+*+*`.

## Open items

- React version deployed Dec 6, 2026 (replaced the single-file version; existing KV data carried over).
- Logo PNGs were cut from a JPG the user supplied (original not in the repo). They may want to confirm with the
  association that using it is fine.
- GitHub: https://github.com/chrispappas/winterhawks-standings (public). Pushes to `main` test and deploy via
  `.github/workflows/deploy.yml`; pull requests only test.

## Backlog (none started)

- Alert when refreshes keep failing (the site otherwise goes quietly stale).
- Season rollover guard: a new season shrinks the games list, and any valid parse replaces the data.
- Overtime/shootout handling if non-zero OTL appears.
- React to `hashchange` for the team picker (only read on load today).
- Extras: "next game" highlight, show schedule `comment` (e.g. "Rink Change") as a tag, playoffs view; optional ESLint/Prettier, TypeScript,
  component tests.
