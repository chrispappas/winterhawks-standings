import { FORM_GAMES } from '../lib/constants.js';
import { ordinal } from '../lib/format.js';
import LeafIcon from './LeafIcon.jsx';
import ShareButton from './ShareButton.jsx';

/** The big record card: W-L-T, rank, points / games / goals, recent form, a share button, and a maple leaf to make the team a favourite. */
export default function TeamSummary({ standing, rank, total, form, isFavourite, onToggleFavourite }) {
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
        {/* Two unbreakable halves, so a narrow screen breaks only between "4th place" and "of 11 teams". */}
        <span className="rank">
          <span className="nowrap">{`${ordinal(rank)} place`}</span> <span className="nowrap">{`of ${total} teams`}</span>
        </span>
        <div className="card-actions">
          <ShareButton />
          <button
            type="button"
            className={isFavourite ? 'card-action fav-button on' : 'card-action fav-button'}
            aria-pressed={isFavourite}
            aria-label="Favourite"
            title={isFavourite ? 'Remove from your favourites at the top' : 'Add a quick link to this team at the top'}
            onClick={onToggleFavourite}
          >
            <LeafIcon size={24} />
            {/* Both labels are always laid out (one invisible), so the button keeps the wider one's width. */}
            <span className="card-action-label" aria-hidden="true">
              <span className={isFavourite ? undefined : 'label-off'}>Fav</span>
              <span className={isFavourite ? 'label-off' : undefined}>Add fav</span>
            </span>
          </button>
        </div>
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
