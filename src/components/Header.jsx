/** `title` is the division's name; plain "Standings" until the list of divisions has loaded. */
export default function Header({ title = 'Standings', subtitle }) {
  return (
    <header className="top">
      <div className="top-inner">
        <div>
          <h1>{title}</h1>
          <p className="subtitle">{subtitle}</p>
        </div>
      </div>
    </header>
  );
}
