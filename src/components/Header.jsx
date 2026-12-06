import site from '@site';

/** Site logo (if the site has one), `title` and the "Updated …" line. */
export default function Header({ title, subtitle }) {
  return (
    <header className="top">
      <div className="top-inner">
        {site.logo && <img className="logo" src="/logo.png" width="50" height="64" alt={site.logo} decoding="async" />}
        <div>
          <h1>{title}</h1>
          <p className="subtitle">{subtitle}</p>
        </div>
      </div>
    </header>
  );
}
