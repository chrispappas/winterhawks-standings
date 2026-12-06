import { shortTeamName } from '../lib/teams.js';

/** A team name that switches to its short form ("WH Blue") on narrow screens, via CSS. */
export default function TeamName({ name }) {
  const short = shortTeamName(name);

  return (
    <span className="team-name">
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
