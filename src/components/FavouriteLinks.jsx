import { slugify } from '../lib/route.js';
import NavLink from './NavLink.jsx';
import StarIcon from './StarIcon.jsx';
import TeamName from './TeamName.jsx';

/**
 * A row of links to the favourite teams, above the pickers, for parents with kids on more than one team.
 * `pathFor(league, team)` is a team's address. The division name is left out on a one-division site
 * (`showLeague` false). The team on screen (`current`) is marked rather than hidden, so links don't move.
 * With no favourites yet, `showHint` puts a line there pointing to the star button instead.
 */
export default function FavouriteLinks({ favourites, leagues, current, pathFor, navigate, showLeague, showHint }) {
  const shown = favourites
    .map((fav) => ({ ...fav, leagueName: leagues?.find((l) => l.id === fav.league)?.name }))
    .filter((fav) => fav.leagueName); // a division no longer on the site
  if (!shown.length) {
    return showHint ? (
      <p className="favourites-hint">
        Tap <StarIcon filled={false} size={13} /> <b>Add fav</b> below to keep a quick link to this team here.
      </p>
    ) : null;
  }

  return (
    <nav className="favourites" aria-label="Favourite teams">
      {shown.map((fav) => {
        const isCurrent = fav.league === current.league && slugify(fav.team) === current.team;
        return (
          <NavLink
            key={`${fav.league}/${fav.team}`}
            className={isCurrent ? 'favourite current' : 'favourite'}
            to={pathFor(fav.league, fav.team)}
            navigate={navigate}
            current={isCurrent}
          >
            <StarIcon size={14} />
            <TeamName name={fav.team} />
            {showLeague && <span className="favourite-league">{fav.leagueName}</span>}
          </NavLink>
        );
      })}
    </nav>
  );
}
