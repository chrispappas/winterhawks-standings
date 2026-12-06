export default function Header({ subtitle }) {
  return (
    <header className="top">
      <div className="top-inner">
        <img className="logo" src="/logo.png" width="50" height="64" alt="Winterhawks logo" decoding="async" />
        <div>
          <h1>Winterhawks U15 A2 NBC</h1>
          <p className="subtitle">{subtitle}</p>
        </div>
      </div>
    </header>
  );
}
