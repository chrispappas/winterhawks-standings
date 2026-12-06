import { useEffect } from 'react';
import Dashboard from './components/Dashboard.jsx';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import LeaguePicker from './components/LeaguePicker.jsx';
import TeamPicker from './components/TeamPicker.jsx';
import { useJson } from './hooks/useJson.js';
import { useSelectedLeague } from './hooks/useSelectedLeague.js';
import { LEAGUES_URL, leagueDataUrl } from './lib/constants.js';
import { formatUpdated } from './lib/format.js';

function subtitleFor({ status, data }) {
  if (status === 'loading') return 'Loading…';
  if (status === 'error') return 'Couldn’t load the latest data. Try again in a minute.';
  if (!data.updated) return data.division;
  // Non-breaking spaces keep "on Dec 6 at 10:48am" together when the line wraps on a phone.
  return `Updated from hockeywinnipeg.ca ${`on ${formatUpdated(data.updated)}`.replaceAll(' ', ' ')}`;
}

export default function App() {
  const index = useJson(LEAGUES_URL);
  const leagues = index.data?.leagues;
  const [leagueId, selectLeague] = useSelectedLeague(leagues);
  const league = leagues?.find((l) => l.id === leagueId);
  const division = useJson(league ? leagueDataUrl(league.id) : null);

  useEffect(() => {
    if (league) document.title = `${league.name} · Winterhawks standings`;
  }, [league]);

  const leaguePicker = leagues && <LeaguePicker leagues={leagues} value={leagueId} onChange={selectLeague} />;

  return (
    <>
      <Header title={league?.name} subtitle={subtitleFor(index.status === 'error' ? index : division)} />
      <div className="wrap">
        {division.status === 'ready' ? (
          <Dashboard key={leagueId} league={leagueId} data={division.data} leaguePicker={leaguePicker} />
        ) : (
          leagues && (
            <div className="pickers">
              {leaguePicker}
              <TeamPicker teams={[]} />
            </div>
          )
        )}
        <Footer sourceUrl={league?.url} />
      </div>
    </>
  );
}
