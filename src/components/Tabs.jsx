const TABS = [
  { id: 'games', label: 'Games' },
  { id: 'standings', label: 'Standings' },
];

export default function Tabs({ value, onChange }) {
  return (
    <div className="tabs" role="group" aria-label="View">
      {TABS.map((tab) => (
        <button key={tab.id} type="button" aria-pressed={value === tab.id} onClick={() => onChange(tab.id)}>
          {tab.label}
        </button>
      ))}
    </div>
  );
}
