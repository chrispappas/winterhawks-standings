import { splitGames } from '../lib/games.js';
import GameList from './GameList.jsx';

function Section({ title, children }) {
  return (
    <>
      <h2>{title}</h2>
      {children}
    </>
  );
}

/** One team's games: upcoming, games still waiting on a score, then results. */
export default function GamesView({ games, team, now }) {
  const { upcoming, awaiting, played } = splitGames(games, team, now);

  return (
    <>
      <Section title="Upcoming">
        {upcoming.length ? (
          <GameList games={upcoming} team={team} />
        ) : (
          <p className="note">No upcoming games posted yet.</p>
        )}
      </Section>

      {awaiting.length > 0 && (
        <Section title="Waiting on score">
          <GameList games={awaiting} team={team} awaitingScore />
        </Section>
      )}

      <Section title="Results">
        {played.length ? <GameList games={played} team={team} /> : <p className="note">No results yet.</p>}
      </Section>
    </>
  );
}
