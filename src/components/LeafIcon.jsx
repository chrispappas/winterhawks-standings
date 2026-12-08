// The Canadian flag's maple leaf (public domain), drawn in its own coordinates (9600 x 4800 flag).
const LEAF =
  'm4890 4430-45-863a95 95 0 0 1 111-98l859 151-116-320a65 65 0 0 1 20-73l941-762-212-99a65 65 0 0 1-34-79l186-572-542 115a65 65 0 0 1-73-38l-105-247-423 454a65 65 0 0 1-111-57l204-1052-327 189a65 65 0 0 1-91-27l-332-652-332 652a65 65 0 0 1-91 27l-327-189 204 1052a65 65 0 0 1-111 57l-423-454-105 247a65 65 0 0 1-73 38l-542-115 186 572a65 65 0 0 1-34 79l-212 99 941 762a65 65 0 0 1 20 73l-116 320 859-151a95 95 0 0 1 111 98l-45 863z';

/**
 * A solid maple leaf in the current text colour. Marks favourite teams: red when the team is a favourite,
 * grey when it isn't (set by CSS). Solid and cropped close because an outline, or a lot of empty margin,
 * turns it into a blob at 16px.
 */
export default function LeafIcon({ size = 16 }) {
  return (
    <svg className="leaf-icon" width={size} height={size} viewBox="2450 330 4700 4150" aria-hidden="true">
      <path d={LEAF} fill="currentColor" />
    </svg>
  );
}
