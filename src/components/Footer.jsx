import site from '@site';
import NavLink from './NavLink.jsx';
import { AUTHOR, REPO_URL, SOURCE_URL } from '../lib/constants.js';

export default function Footer({ sourceUrl = SOURCE_URL, homePath, navigate }) {
  return (
    <footer>
      <p>
        {/* prettier-ignore */}
        Unofficial, parent-run site. Scores and standings are copied from the <a href={sourceUrl}>Hockey Winnipeg website</a> every hour from 7am to 1am. Check there for the official record and any game changes.
      </p>
      {site.crossLink && (
        <p>
          <a href={site.crossLink.url}>{site.crossLink.text}</a>
        </p>
      )}
      <p>
        {`Made by ${AUTHOR} with Claude · `}
        <a href={REPO_URL}>Source on GitHub</a>
        {homePath && (
          <>
            {' · '}
            <NavLink to={homePath} navigate={navigate}>
              About this site
            </NavLink>
          </>
        )}
      </p>
    </footer>
  );
}
