import { useState } from 'react';
import { DEFAULT_SORT, SORT_COLUMNS, formatPct, nextSort, sortStandings, visibleColumns } from '../lib/standings.js';
import { isOurTeam } from '../lib/teams.js';
import TeamName from './TeamName.jsx';

/**
 * Full standings, in the order Hockey Winnipeg publishes them until a column heading is tapped.
 * "#" is always the published place. Click or press Enter/Space on a row to pick that team.
 */
export default function StandingsTable({ league, standings, selectedTeam, onSelectTeam }) {
  const [sort, setSort] = useState(DEFAULT_SORT);
  const rows = sortStandings(standings, sort);
  const columns = visibleColumns(standings);

  return (
    <>
      <h2>Standings</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {columns.map((key) => {
                const active = sort.key === key;
                return (
                  <th
                    key={key}
                    className={key === 'team' ? 'team' : undefined}
                    aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}
                  >
                    <button
                      type="button"
                      className={active ? 'sort active' : 'sort'}
                      onClick={() => setSort((s) => nextSort(s, key))}
                    >
                      {SORT_COLUMNS[key].label}
                      {active && key !== 'rank' && (
                        <span className="sort-arrow" aria-hidden="true">
                          {sort.dir === 'asc' ? '▲' : '▼'}
                        </span>
                      )}
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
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
                <td>{s.rank}</td>
                <td className="team">
                  <TeamName name={s.team} showLogo={isOurTeam(league, s.team)} />
                </td>
                <td>{s.gp}</td>
                <td>{s.w}</td>
                <td>{s.l}</td>
                <td>{s.t}</td>
                {columns.includes('otl') && <td>{s.otl}</td>}
                <td className="pts">{s.pts}</td>
                <td>{formatPct(s.pct)}</td>
                <td>{s.gf}</td>
                <td>{s.ga}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="note note-below">
        {sort.key === 'rank'
          ? 'Tap a column heading to sort, or a team to see its games. # is the place published by Hockey Winnipeg.'
          : 'Sorted by ' + SORT_COLUMNS[sort.key].label + '. Tap # to go back to the published order.'}
      </p>
    </>
  );
}
