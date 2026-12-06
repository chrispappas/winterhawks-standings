import { formatDay, formatTime } from '../lib/format.js';
import { resultFor } from '../lib/games.js';
import TeamName from './TeamName.jsx';

/** One game, shown from `team`'s point of view: date and start time, opponent and arena, result. */
export default function GameRow({ game, team, awaitingScore }) {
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
        ) : (
          awaitingScore && <span className="pending">Not posted</span>
        )}
      </div>
    </li>
  );
}
