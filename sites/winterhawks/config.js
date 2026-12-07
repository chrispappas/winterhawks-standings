// The Winterhawks site: winterhawks.wpghockey.ca. One division, Winterhawks branding.
// The Worker's matching division list is LEAGUES in wrangler.toml.
export default {
  title: 'Winterhawks U15 A2 NBC', // header and browser tab
  logo: 'Winterhawks logo', // alt text for /logo.png (this site's public/ folder); false for no logo
  leagues: ['u15-a2-nbc'], // with just one, there's no division picker and addresses are /<team>
  defaultLeague: 'u15-a2-nbc',
  defaultTeam: 'Winterhawks White',
  ourTeam: 'Winterhawks White', // gets the small logo in the standings
  home: false, // no home page: / opens the default team
  crossLink: { text: 'Other divisions and age groups', url: 'https://wpghockey.ca' },
};
