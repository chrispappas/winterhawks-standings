// The address is the selection: /<division id>/<team slug>, e.g. /u15-a2-nbc/winterhawks-white.
// A site with one division (`singleLeague`) leaves the division out: /winterhawks-white.

/** "Winterhawks White" -> "winterhawks-white" (the same rule the Worker uses for division ids). */
export function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** "/u15-a2-nbc/winterhawks-white" -> { league: "u15-a2-nbc", team: "winterhawks-white" } (missing parts are ''). */
export function parsePath(pathname, { singleLeague = '' } = {}) {
  const parts = pathname.split('/').filter(Boolean).map((part) => slugify(safeDecode(part)));
  if (singleLeague) return { league: singleLeague, team: parts[0] || '' };
  const [league = '', team = ''] = parts;
  return { league, team };
}

function safeDecode(part) {
  try {
    return decodeURIComponent(part);
  } catch {
    return part;
  }
}

/** ("u15-a2-nbc", "Winterhawks White") -> "/u15-a2-nbc/winterhawks-white" ("/winterhawks-white" with `singleLeague`). */
export function buildPath(league, team = '', { singleLeague = '' } = {}) {
  return '/' + [singleLeague ? '' : league, team && slugify(team)].filter(Boolean).join('/');
}
