export default function TeamPicker({ teams, value, onChange }) {
  return (
    <>
      <label htmlFor="team-picker" className="sr-only">
        Choose a team
      </label>
      <select id="team-picker" value={value} onChange={(e) => onChange(e.target.value)}>
        {teams.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>
    </>
  );
}
