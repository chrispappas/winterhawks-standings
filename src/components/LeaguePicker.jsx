import { groupLeagues } from '../lib/leagues.js';

/** Division picker, grouped by age (U9, U11, …). */
export default function LeaguePicker({ leagues, value, onChange }) {
  return (
    <>
      <label htmlFor="league-picker" className="sr-only">
        Choose a division
      </label>
      <select id="league-picker" value={value} onChange={(e) => onChange(e.target.value)}>
        {groupLeagues(leagues).map((group) => (
          <optgroup key={group.label} label={group.label}>
            {group.leagues.map((league) => (
              <option key={league.id} value={league.id}>
                {league.name}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </>
  );
}
