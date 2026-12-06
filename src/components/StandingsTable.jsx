import TeamName from './TeamName.jsx';

/**
 * Full standings, in the order Hockey Winnipeg publishes them.
 * Click or press Enter/Space on a row to pick that team.
 */
export default function StandingsTable({ standings, selectedTeam, onSelectTeam }) {
  return (
    <>
      <h2>Standings</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th className="team">Team</th>
              <th>GP</th>
              <th>W</th>
              <th>L</th>
              <th>T</th>
              <th>OTL</th>
              <th>PTS</th>
              <th>GF</th>
              <th>GA</th>
            </tr>
          </thead>
          <tbody>
            {standings.map((s, i) => (
              <tr
                key={s.team}
                className={s.team === selectedTeam ? 'selected' : undefined}
                tabIndex={0}
                onClick={() => onSelectTeam(s.team)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectTeam(s.team);
                  }
                }}
              >
                <td>{i + 1}</td>
                <td className="team">
                  <TeamName name={s.team} showLogo />
                </td>
                <td>{s.gp}</td>
                <td>{s.w}</td>
                <td>{s.l}</td>
                <td>{s.t}</td>
                <td>{s.otl}</td>
                <td className="pts">{s.pts}</td>
                <td>{s.gf}</td>
                <td>{s.ga}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="note note-below">Tap a team to see its games. Order is as published by Hockey Winnipeg.</p>
    </>
  );
}
