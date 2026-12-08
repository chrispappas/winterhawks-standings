// The all-divisions site: wpghockey.ca. No club branding.
export default {
  title: 'Winnipeg hockey standings', // shown until a division loads, then the division's name
  logo: { src: '/logo.svg', alt: '', width: 56, height: 44 }, // header logo (a puck with a maple leaf), from public/; decorative, so no alt text
  leagues: null, // every division the Worker finds
  defaultLeague: null, // first division in the list
  defaultTeam: null, // first team alphabetically
  ourTeam: null,
  home: true, // home page at / (about the site, every division); divisions at /<id>
  crossLink: null,
};
