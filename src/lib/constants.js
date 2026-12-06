// The division ("league") and team shown to someone visiting for the first time.
export const DEFAULT_LEAGUE = 'u15-a2-nbc';
export const DEFAULT_TEAM = 'Winterhawks White'; // in DEFAULT_LEAGUE

// In any other division, the first team whose name starts with this is shown first.
export const CLUB = 'Winterhawks';

// "Our" team: gets the small logo in the standings so it stands out.
export const OUR_TEAM = { league: 'u15-a2-nbc', team: 'Winterhawks White' };

// Shorter team names for narrow screens (phones). Each rule replaces `from` with `to` in a team name,
// e.g. "Winterhawks Blue" -> "WH Blue". The breakpoint is NARROW_MAX_WIDTH in src/styles/app.css.
export const SHORT_NAME_RULES = [{ from: 'Winterhawks', to: 'WH' }];
// Manitoba is permanently UTC-5 (no daylight saving). A fixed offset is used instead of the
// 'America/Winnipeg' time zone because older phones and browsers still have the old UTC-6 winter rule.
export const UTC_OFFSET_HOURS = -5;
export const SOURCE_URL = 'https://www.hockeywinnipeg.ca/'; // footer link until a division has loaded

// Footer credit line.
export const AUTHOR = 'Chris Pappas';
export const REPO_URL = 'https://github.com/chrispappas/winterhawks-standings';

// Served by the Worker (from storage), or from public/ while developing.
export const LEAGUES_URL = '/leagues.json';
export const leagueDataUrl = (id) => `/data/${id}.json`;

// Show a warning banner if the data hasn't refreshed in this many hours.
export const STALE_AFTER_HOURS = 24;

// How many upcoming games to show before the "Show more" button.
export const UPCOMING_SHOWN = 1;

// How many recent games to show as W/L/T chips on the team summary.
export const FORM_GAMES = 5;
