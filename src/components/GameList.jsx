import GameRow from './GameRow.jsx';

/** Pass `standings` to show each opponent's record and streak on unplayed games. */
export default function GameList({ games, team, standings, awaitingScore = false }) {
  return (
    <ul className="games">
      {games.map((game) => (
        <GameRow
          key={game.id}
          game={game}
          team={team}
          opponentStanding={standings?.find((s) => s.team === (game.home === team ? game.visitor : game.home))}
          awaitingScore={awaitingScore}
        />
      ))}
    </ul>
  );
}
