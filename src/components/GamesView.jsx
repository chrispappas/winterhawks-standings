import { useState } from 'react';
import { UPCOMING_SHOWN } from '../lib/constants.js';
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
export default function GamesView({ games, standings, team, now }) {
  const { upcoming, awaiting, played } = splitGames(games, team, now);
  const [showAllUpcoming, setShowAllUpcoming] = useState(false);
  const hiddenCount = upcoming.length - UPCOMING_SHOWN;
  const shownUpcoming = showAllUpcoming ? upcoming : upcoming.slice(0, UPCOMING_SHOWN);

  return (
    <>
      <Section title="Upcoming">
        {upcoming.length ? (
          <>
            <GameList games={shownUpcoming} team={team} standings={standings} />
            {hiddenCount > 0 && (
              <button
                type="button"
                className="text-button"
                aria-expanded={showAllUpcoming}
                onClick={() => setShowAllUpcoming((v) => !v)}
              >
                {showAllUpcoming ? 'Show fewer' : `Show ${hiddenCount} more`}
              </button>
            )}
          </>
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
