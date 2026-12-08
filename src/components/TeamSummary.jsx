import { FORM_GAMES } from '../lib/constants.js';
import { ordinal } from '../lib/format.js';
import StarIcon from './StarIcon.jsx';

/** The big record card: W-L-T, rank, points / games / goals, recent form, and a star to save the team. */
export default function TeamSummary({ standing, rank, total, form, starred, onToggleStar }) {
  const record = `${standing.w}-${standing.l}-${standing.t}${standing.otl ? '-' + standing.otl : ''}`;
  const stats = [
    ['Pts', standing.pts],
    ['GP', standing.gp],
    ['GF', standing.gf],
    ['GA', standing.ga],
  ];

  return (
    <section className="card summary">
      <div className="record">
        <span className="record-value">{record}</span>
        <span className="rank">{`${ordinal(rank)} place of ${total} teams`}</span>
        <button
          type="button"
          className={starred ? 'star-button starred' : 'star-button'}
          aria-pressed={starred}
          aria-label={starred ? `Unstar ${standing.team}` : `Star ${standing.team}`}
          title={starred ? 'Starred: tap to remove from the links at the top' : 'Star this team for a quick link at the top'}
          onClick={onToggleStar}
        >
          <StarIcon filled={starred} size={22} />
        </button>
      </div>

      <div className="stats">
        {stats.map(([label, value]) => (
          <div className="stat" key={label}>
            <b>{value}</b>
            <span>{label}</span>
          </div>
        ))}
      </div>

      {form.length > 0 && (
        <div className="form">
          <span className="form-label">{`Last ${FORM_GAMES}`}</span>
          {form.map((outcome, i) => (
            <span key={i} className={`chip ${outcome}`}>
              {outcome}
            </span>
          ))}
          {standing.streak && <span className="streak">{`Streak ${standing.streak}`}</span>}
        </div>
      )}
    </section>
  );
}
