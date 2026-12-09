// The all-divisions site: wpghockey.ca. No club branding.
export default {
  title: 'Winnipeg hockey standings', // shown until a division loads, then the division's name
  appName: 'WPG HKY', // the name under the icon when the site is added to a home screen (also in public/manifest.webmanifest)
  logo: { src: '/logo.svg', alt: '', width: 57, height: 44 }, // header logo (a puck with a maple leaf and "WPG HKY"), from public/; decorative, so no alt text
  leagues: null, // every division the Worker finds
  defaultLeague: null, // first division in the list
  defaultTeam: null, // first team alphabetically
  ourTeam: null,
  home: true, // home page at / (about the site, every division); divisions at /<id>
  crossLink: null,
};
