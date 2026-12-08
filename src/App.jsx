import site from '@site';
import { useCallback, useEffect } from 'react';
import Dashboard from './components/Dashboard.jsx';
import FavoriteLinks from './components/FavoriteLinks.jsx';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import Home from './components/Home.jsx';
import LeaguePicker from './components/LeaguePicker.jsx';
import TeamPicker from './components/TeamPicker.jsx';
import { useFavorites } from './hooks/useFavorites.js';
import { useJson } from './hooks/useJson.js';
import { useRoute } from './hooks/useRoute.js';
import { readStored, store } from './hooks/storage.js';
import { LEAGUES_URL, leagueDataUrl } from './lib/constants.js';
import { formatUpdated } from './lib/format.js';
import { chooseLeague } from './lib/leagues.js';
import { buildPath } from './lib/route.js';

// A site with one division has no division picker, a fixed title and addresses without the division (/kings).
const singleLeague = site.leagues?.length === 1 ? site.leagues[0] : '';
const routeOptions = { singleLeague };
const homePath = site.home ? '/' : null; // sites with a home page show it at /, instead of a division

function subtitleFor({ status, data }) {
  if (status === 'loading') return 'Loading…';
  if (status === 'error') return 'Couldn’t load the latest data. Try again in a minute.';
  if (!data.updated) return data.division;
  // Non-breaking spaces keep "on Dec 6 at 10:48am" together when the line wraps on a phone.
  return `Updated from hockeywinnipeg.ca ${`on ${formatUpdated(data.updated)}`.replaceAll(' ', ' ')}`;
}

export default function App() {
  const index = useJson(LEAGUES_URL);
  const leagues = index.data?.leagues.filter((l) => !site.leagues || site.leagues.includes(l.id));
  const [route, navigate] = useRoute(routeOptions);
  const onHome = Boolean(homePath) && !route.league;
  const leagueId =
    !onHome &&
    leagues?.length &&
    chooseLeague(leagues, { fromPath: route.league, stored: readStored('league'), fallback: site.defaultLeague });
  const league = leagues?.find((l) => l.id === leagueId);
  const division = useJson(league ? leagueDataUrl(league.id) : null);

  // Picking a division goes to /<division>; Dashboard then fills in the team.
  const selectLeague = useCallback(
    (id) => {
      store('league', id);
      navigate(buildPath(id));
    },
    [navigate],
  );
  const pathFor = useCallback((team) => buildPath(leagueId, team, routeOptions), [leagueId]);
  const [favorites, toggleFavorite] = useFavorites();
  const favoriteLinks = (
    <FavoriteLinks
      favorites={favorites}
      leagues={leagues}
      current={{ league: onHome ? '' : leagueId, team: route.team }}
      pathFor={(id, team) => buildPath(id, team, routeOptions)}
      navigate={navigate}
      showLeague={!singleLeague}
    />
  );
  const title = singleLeague || onHome ? site.title : league?.name || site.title;

  // Once a division has loaded, Dashboard puts the team in the tab title instead.
  useEffect(() => {
    if (division.status !== 'ready') document.title = title;
  }, [title, division.status]);

  const leaguePicker = leagues && !singleLeague && (
    <LeaguePicker leagues={leagues} value={leagueId} onChange={selectLeague} />
  );

  if (onHome) {
    const lastLeague = leagues?.find((l) => l.id === readStored('league'));
    return (
      <>
        <Header title={title} subtitle={subtitleFor(index)} homePath={homePath} navigate={navigate} />
        <div className="wrap">
          {favoriteLinks}
          <Home leagues={leagues} lastLeague={lastLeague} navigate={navigate} />
          <Footer homePath={homePath} navigate={navigate} />
        </div>
      </>
    );
  }

  return (
    <>
      <Header
        title={title}
        subtitle={subtitleFor(index.status === 'error' ? index : division)}
        homePath={homePath}
        navigate={navigate}
      />
      <div className="wrap">
        {favoriteLinks}
        {division.status === 'ready' ? (
          <Dashboard
            key={leagueId}
            league={league}
            title={title}
            data={division.data}
            teamFromPath={route.team}
            pathFor={pathFor}
            navigate={navigate}
            leaguePicker={leaguePicker}
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
          />
        ) : (
          leagues && (
            <div className={leaguePicker ? 'pickers' : 'pickers single'}>
              {leaguePicker}
              <TeamPicker teams={[]} />
            </div>
          )
        )}
        <Footer sourceUrl={league?.url} homePath={homePath} navigate={navigate} />
      </div>
    </>
  );
}
