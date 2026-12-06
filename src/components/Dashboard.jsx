import { useEffect, useMemo, useState } from 'react';
import { readStored, store } from '../hooks/storage.js';
import { winnipegNow } from '../lib/format.js';
import { isStale, recentForm, scoresPublished } from '../lib/games.js';
import { buildPath } from '../lib/route.js';
import { chooseTeam, teamNames } from '../lib/teams.js';
import GamesView from './GamesView.jsx';
import StaleBanner from './StaleBanner.jsx';
import StandingsTable from './StandingsTable.jsx';
import Tabs from './Tabs.jsx';
import TeamPicker from './TeamPicker.jsx';
import TeamSummary from './TeamSummary.jsx';

/**
 * Everything below the header, once a division's data has loaded. `leaguePicker` sits beside the team picker.
 * The team comes from the address (`route.team`), else the one remembered for this division, else the first.
 */
export default function Dashboard({ league, data, route, navigate, leaguePicker }) {
  const teams = useMemo(() => teamNames(data.standings), [data.standings]);
  const storageKey = `team:${league.id}`;
  const team = chooseTeam(teams, { fromPath: route.team, stored: readStored(storageKey) });
  const [tab, setTab] = useState('games');

  // Keep the address showing exactly what's on screen (/u15-a2-nbc/winterhawks-white), so it can be bookmarked.
  useEffect(() => {
    navigate(buildPath(league.id, team), { replace: true });
    document.title = `${team} · ${league.name} standings`;
  }, [navigate, league, team]);

  function selectTeam(name) {
    store(storageKey, name);
    navigate(buildPath(league.id, name));
  }

  const rankIndex = data.standings.findIndex((s) => s.team === team);

  // Tapping a team in the standings jumps to that team's games.
  function handleStandingsSelect(name) {
    selectTeam(name);
    setTab('games');
    window.scrollTo({ top: 0 });
  }

  return (
    <>
      <div className="pickers">
        {leaguePicker}
        <TeamPicker teams={teams} value={team} onChange={selectTeam} />
      </div>
      {isStale(data.updated) && <StaleBanner />}
      {rankIndex >= 0 && (
        <TeamSummary
          standing={data.standings[rankIndex]}
          rank={rankIndex + 1}
          total={data.standings.length}
          form={recentForm(data.games, team)}
        />
      )}
      <Tabs value={tab} onChange={setTab} />
      {tab === 'games' ? (
        <GamesView
          key={team}
          games={data.games}
          standings={data.standings}
          team={team}
          now={winnipegNow()}
          scoresPublished={scoresPublished(data)}
        />
      ) : (
        <StandingsTable standings={data.standings} selectedTeam={team} onSelectTeam={handleStandingsSelect} />
      )}
    </>
  );
}
