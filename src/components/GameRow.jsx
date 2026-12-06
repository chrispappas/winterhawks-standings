import { formatDay, formatTime } from '../lib/format.js';
import { resultFor } from '../lib/games.js';
import { formatRecord } from '../lib/standings.js';
import TeamName from './TeamName.jsx';

/**
 * One game, shown from `team`'s point of view: date and start time, opponent and arena, then the result,
 * or (for upcoming games given `opponentStanding`) the opponent's record, streak, GF and GA.
 */
export default function GameRow({ game, team, opponentStanding, awaitingScore }) {
  const { weekday, date } = formatDay(game.datetime);
  const { isHome, opponent, us, them, outcome } = resultFor(game, team);

  return (
    <li className="game">
      <div className="game-date">
        <b>{weekday}</b>
        <span>{date}</span>
        <time className="game-time" dateTime={game.datetime}>{formatTime(game.datetime)}</time>
      </div>

      <div>
        <div className="opponent">
          {isHome ? 'vs ' : '@ '}
          <TeamName name={opponent} />
        </div>
        <div className="where">{game.arena}</div>
      </div>

      <div className="game-result">
        {game.played ? (
          <>
            <span className={`badge ${outcome}`}>{outcome}</span>
            <span className="score">{`${us}–${them}`}</span>
          </>
        ) : awaitingScore ? (
          <span className="pending">Not posted</span>
        ) : (
          opponentStanding && (
            <span className="opp-record" title={`${opponent}: record (W-L-T), streak, goals for and against`}>
              <span>
                <b>{formatRecord(opponentStanding)}</b>
                {opponentStanding.streak && <span className="opp-streak">{opponentStanding.streak}</span>}
              </span>
              <span className="opp-goals">{`${opponentStanding.gf} GF · ${opponentStanding.ga} GA`}</span>
            </span>
          )
        )}
      </div>
    </li>
  );
}
