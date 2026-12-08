import site from '@site';
import { shortTeamName } from '../lib/teams.js';

/**
 * A team name that switches to its short form ("WH Blue") on narrow screens, via CSS.
 * With `showLogo` (the site's `ourTeam`), it also gets the site's small logo in front.
 */
export default function TeamName({ name, showLogo = false }) {
  const short = shortTeamName(name);

  return (
    <span className={showLogo ? 'team-name ours' : 'team-name'}>
      {showLogo && <img className="team-logo" src={site.logo.src} width="14" height="18" alt="" />}
      {short === name ? (
        name
      ) : (
        <>
          <span className="name-full">{name}</span>
          <span className="name-short" title={name}>
            {short}
          </span>
        </>
      )}
    </span>
  );
}
