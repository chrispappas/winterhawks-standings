export const DEFAULT_TEAM = 'Winterhawks White';
// Manitoba is permanently UTC-5 (no daylight saving). A fixed offset is used instead of the
// 'America/Winnipeg' time zone because older phones and browsers still have the old UTC-6 winter rule.
export const UTC_OFFSET_HOURS = -5;
export const SOURCE_URL = 'https://www.hockeywinnipeg.ca/a2-u15-nbc';
export const DATA_URL = '/data.json';

// Show a warning banner if the data hasn't refreshed in this many hours.
export const STALE_AFTER_HOURS = 24;

// How many upcoming games to show before the "Show more" button.
export const UPCOMING_SHOWN = 1;

// How many recent games to show as W/L/T chips on the team summary.
export const FORM_GAMES = 5;
