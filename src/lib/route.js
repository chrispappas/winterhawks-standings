// The address is the selection: /<division id>/<team slug>, e.g. /u15-a2-nbc/winterhawks-white.

/** "Winterhawks White" -> "winterhawks-white" (the same rule the Worker uses for division ids). */
export function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** "/u15-a2-nbc/winterhawks-white" -> { league: "u15-a2-nbc", team: "winterhawks-white" } (missing parts are ''). */
export function parsePath(pathname) {
  const [league = '', team = ''] = pathname.split('/').filter(Boolean).map((part) => slugify(safeDecode(part)));
  return { league, team };
}

function safeDecode(part) {
  try {
    return decodeURIComponent(part);
  } catch {
    return part;
  }
}

/** ("u15-a2-nbc", "Winterhawks White") -> "/u15-a2-nbc/winterhawks-white". The team is optional. */
export function buildPath(league, team = '') {
  return '/' + [league, team && slugify(team)].filter(Boolean).join('/');
}
