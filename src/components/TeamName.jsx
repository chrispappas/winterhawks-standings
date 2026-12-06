import { OUR_TEAM } from '../lib/constants.js';
import { shortTeamName } from '../lib/teams.js';

/**
 * A team name that switches to its short form ("WH Blue") on narrow screens, via CSS.
 * With `showLogo`, our team also gets the small Winterhawks logo in front.
 */
export default function TeamName({ name, showLogo = false }) {
  const short = shortTeamName(name);
  const logo = showLogo && name === OUR_TEAM;

  return (
    <span className={logo ? 'team-name ours' : 'team-name'}>
      {logo && <img className="team-logo" src="/logo.png" width="14" height="18" alt="" />}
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
