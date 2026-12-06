import GameRow from './GameRow.jsx';

export default function GameList({ games, team, awaitingScore = false }) {
  return (
    <ul className="games">
      {games.map((game) => (
        <GameRow key={game.id} game={game} team={team} awaitingScore={awaitingScore} />
      ))}
    </ul>
  );
}
