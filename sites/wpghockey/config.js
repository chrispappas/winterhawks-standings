// The all-divisions site: wpghockey.ca. No club branding.
export default {
  title: 'Winnipeg hockey standings', // shown until a division loads, then the division's name
  logo: false,
  leagues: null, // every division the Worker finds
  defaultLeague: null, // first division in the list
  defaultTeam: null, // first team alphabetically
  ourTeam: null,
  home: true, // home page at / (about the site, every division); divisions at /<id>
  crossLink: null,
};
