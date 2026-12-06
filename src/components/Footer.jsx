import { AUTHOR, REPO_URL, SOURCE_URL } from '../lib/constants.js';

export default function Footer() {
  return (
    <footer>
      <p>
        {/* prettier-ignore */}
        Unofficial, parent-run site. Scores and standings are copied from the <a href={SOURCE_URL}>Hockey Winnipeg website</a> every 3 hours. Check there for the official record and any game changes.
      </p>
      <p>
        {`Made by ${AUTHOR} with Claude · `}
        <a href={REPO_URL}>Source on GitHub</a>
      </p>
    </footer>
  );
}
