import { useMemo, useState } from 'react';
import { useSelectedTeam } from '../hooks/useSelectedTeam.js';
import { winnipegNow } from '../lib/format.js';
import { isStale, recentForm, scoresPublished } from '../lib/games.js';
import { teamNames } from '../lib/teams.js';
import GamesView from './GamesView.jsx';
import StaleBanner from './StaleBanner.jsx';
import StandingsTable from './StandingsTable.jsx';
import Tabs from './Tabs.jsx';
import TeamPicker from './TeamPicker.jsx';
import TeamSummary from './TeamSummary.jsx';

/** Everything below the header, once a division's data has loaded. `leaguePicker` sits beside the team picker. */
export default function Dashboard({ league, data, leaguePicker }) {
  const teams = useMemo(() => teamNames(data.standings), [data.standings]);
  const [team, selectTeam] = useSelectedTeam(teams, league);
  const [tab, setTab] = useState('games');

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
        <StandingsTable
          league={league}
          standings={data.standings}
          selectedTeam={team}
          onSelectTeam={handleStandingsSelect}
        />
      )}
    </>
  );
}
