/** `title` is the division's name; plain "Winterhawks" until the list of divisions has loaded. */
export default function Header({ title = 'Winterhawks', subtitle }) {
  return (
    <header className="top">
      <div className="top-inner">
        <img className="logo" src="/logo.png" width="50" height="64" alt="Winterhawks logo" decoding="async" />
        <div>
          <h1>{title}</h1>
          <p className="subtitle">{subtitle}</p>
        </div>
      </div>
    </header>
  );
}
