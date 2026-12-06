import Dashboard from './components/Dashboard.jsx';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import { useLeagueData } from './hooks/useLeagueData.js';
import { formatUpdated } from './lib/format.js';

function subtitleFor({ status, data }) {
  if (status === 'loading') return 'Loading…';
  if (status === 'error') return 'Couldn’t load the latest data. Try again in a minute.';
  if (!data.updated) return data.division;
  // Non-breaking spaces keep "on Dec 6 at 10:48am" together when the line wraps on a phone.
  return `Updated from hockeywinnipeg.ca ${`on ${formatUpdated(data.updated)}`.replaceAll(' ', '\u00a0')}`;
}

export default function App() {
  const league = useLeagueData();

  return (
    <>
      <Header subtitle={subtitleFor(league)} />
      <div className="wrap">
        {league.status === 'ready' && <Dashboard data={league.data} />}
        <Footer />
      </div>
    </>
  );
}
