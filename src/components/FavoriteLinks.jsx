import { slugify } from '../lib/route.js';
import NavLink from './NavLink.jsx';
import StarIcon from './StarIcon.jsx';
import TeamName from './TeamName.jsx';

/**
 * A row of links to the starred teams, above the pickers, for parents with kids on more than one team.
 * `pathFor(league, team)` is a team's address. The division name is left out on a one-division site
 * (`showLeague` false). The team on screen (`current`) is marked rather than hidden, so links don't move.
 */
export default function FavoriteLinks({ favorites, leagues, current, pathFor, navigate, showLeague }) {
  const shown = favorites
    .map((fav) => ({ ...fav, leagueName: leagues?.find((l) => l.id === fav.league)?.name }))
    .filter((fav) => fav.leagueName); // a division no longer on the site
  if (!shown.length) return null;

  return (
    <nav className="favorites" aria-label="Starred teams">
      {shown.map((fav) => {
        const isCurrent = fav.league === current.league && slugify(fav.team) === current.team;
        return (
          <NavLink
            key={`${fav.league}/${fav.team}`}
            className={isCurrent ? 'favorite current' : 'favorite'}
            to={pathFor(fav.league, fav.team)}
            navigate={navigate}
            current={isCurrent}
          >
            <StarIcon size={14} />
            <TeamName name={fav.team} />
            {showLeague && <span className="favorite-league">{fav.leagueName}</span>}
          </NavLink>
        );
      })}
    </nav>
  );
}
