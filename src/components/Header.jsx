import site from '@site';
import NavLink from './NavLink.jsx';

/** Site logo (if the site has one), `title` and the "Updated …" line. With `homePath`, the logo and title link home. */
export default function Header({ title, subtitle, homePath, navigate }) {
  const logo = site.logo && (
    <img className="logo" src={site.logo.src} width={site.logo.width} height={site.logo.height} alt={site.logo.alt} decoding="async" />
  );
  return (
    <header className="top">
      <div className="top-inner">
        {logo && homePath ? (
          // The title beside it is the same link, so screen readers and the keyboard skip this one.
          <NavLink className="logo-link" to={homePath} navigate={navigate} tabIndex={-1} aria-hidden="true">
            {logo}
          </NavLink>
        ) : (
          logo
        )}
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
