import site from '@site';
import NavLink from './NavLink.jsx';

/** Site logo (if the site has one), `title` and the "Updated …" line. With `homePath`, the title links home. */
export default function Header({ title, subtitle, homePath, navigate }) {
  return (
    <header className="top">
      <div className="top-inner">
        {site.logo && <img className="logo" src="/logo.png" width="50" height="64" alt={site.logo} decoding="async" />}
        <div>
          <h1>
            {homePath ? (
              <NavLink className="home-link" to={homePath} navigate={navigate}>
                {title}
              </NavLink>
            ) : (
              title
            )}
          </h1>
          <p className="subtitle">{subtitle}</p>
        </div>
      </div>
    </header>
  );
}
