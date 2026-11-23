import { useMemo, useState } from 'react'
import { Search, Users, Goal, Footprints, Shield, Trophy, Dices, UserPlus, CalendarCheck, ShieldCheck } from 'lucide-react'
import MatchScreen from './MatchScreen'
import TeamGenerator from './TeamGenerator'
import ClubsScreen from './ClubsScreen'
import PlayerRegistration from './PlayerRegistration'
import TournamentFormat from './TournamentFormat'
import AuthGate from './AuthGate'

function PlayerList({ players, teams, onGenerate, onNavigate, onRegister }) {
  const [search, setSearch] = useState('')
  const filteredPlayers = useMemo(() => players.filter(player => player.name.toLocaleLowerCase('pt-BR').includes(search.toLocaleLowerCase('pt-BR'))), [players, search])
  const teamById = Object.fromEntries(teams.map(team => [team.id, team]))
  const totalMatches = players.reduce((sum, player) => sum + (player.matches || 0), 0)

  return <main className="mx-auto min-h-screen w-full max-w-6xl px-4 py-8 sm:px-8 sm:py-12">
    <header className="mb-8"><div className="flex items-center justify-between border-y-2 border-ink py-2 font-mono text-[10px] uppercase tracking-[.22em]"><span>Dossiê do campeonato</span><span>Elenco oficial</span></div><div className="mt-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="mb-2 font-mono text-[10px] uppercase tracking-[.25em] text-ink/55">Registro oficial · Temporada atual</p><h1 className="font-display text-4xl uppercase leading-[.95] sm:text-6xl">Elenco de<br/>jogadores</h1><p className="mt-3 font-serif text-xl italic text-ink/70">Acompanhamento dos participantes e suas estatísticas.</p></div><div className="inline-flex w-fit -rotate-2 items-center gap-2 border-2 border-pine px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-widest text-pine"><ShieldCheck size={15}/> Painel estatístico</div></div></header>

    <section className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-4">
      <div className="paper-card p-3 sm:p-4"><Users className="mb-2" size={17}/><p className="font-display text-3xl sm:text-4xl">{players.length.toString().padStart(2, '0')}</p><p className="mt-1 font-mono text-[9px] uppercase tracking-wider text-ink/60">Jogadores</p></div>
      <div className="paper-card p-3 sm:p-4"><Goal className="mb-2" size={17}/><p className="font-display text-3xl sm:text-4xl">{players.reduce((sum, p) => sum + (p.goals || 0), 0)}</p><p className="mt-1 font-mono text-[9px] uppercase tracking-wider text-ink/60">Gols</p></div>
      <div className="paper-card p-3 sm:p-4"><Footprints className="mb-2" size={17}/><p className="font-display text-3xl sm:text-4xl">{players.reduce((sum, p) => sum + (p.assists || 0), 0)}</p><p className="mt-1 font-mono text-[9px] uppercase tracking-wider text-ink/60">Assistências</p></div>
      <div className="paper-card p-3 sm:p-4"><CalendarCheck className="mb-2" size={17}/><p className="font-display text-3xl sm:text-4xl">{totalMatches}</p><p className="mt-1 font-mono text-[9px] uppercase tracking-wider text-ink/60">Participações em jogos</p></div>
    </section>

    <div className="mb-4 flex items-center gap-3 border-2 border-ink bg-white/70 px-4 py-3 shadow-[3px_3px_0_#181818] focus-within:bg-white"><Search size={18} className="shrink-0 text-ink/55"/><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Buscar jogador pelo nome..." aria-label="Buscar jogador pelo nome" className="w-full bg-transparent font-mono text-xs outline-none placeholder:text-ink/35"/><span className="hidden whitespace-nowrap font-mono text-[9px] uppercase text-ink/45 sm:block">{filteredPlayers.length} encontrados</span></div>

    <section className="overflow-hidden border-2 border-ink bg-white shadow-[5px_5px_0_#181818]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead>
            <tr className="border-b-2 border-ink bg-[#E5E2DC]">
              <th scope="col" className="w-[34%] px-5 py-3 font-mono text-[10px] font-bold uppercase tracking-wider">Nome do jogador</th>
              <th scope="col" className="w-[28%] px-4 py-3 font-mono text-[10px] font-bold uppercase tracking-wider">Clube</th>
              <th scope="col" className="w-[12%] px-3 py-3 text-center font-mono text-[10px] font-bold uppercase tracking-wider">Gols</th>
              <th scope="col" className="w-[14%] px-3 py-3 text-center font-mono text-[10px] font-bold uppercase tracking-wider">Assistências</th>
              <th scope="col" className="w-[12%] px-3 py-3 text-center font-mono text-[10px] font-bold uppercase tracking-wider">Jogos</th>
            </tr>
          </thead>
          <tbody>
            {filteredPlayers.length ? filteredPlayers.map((player, index) => {
              const team = teamById[player.team]
              return <tr key={player.id} className="border-b border-ink/15 last:border-0 hover:bg-[#F7F5F0]">
                <td className="px-5 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden border-2 border-ink bg-[#F2E3B8]">{typeof player.avatar === 'string' && player.avatar.startsWith('data:image/svg+xml') ? <img src={player.avatar} alt={`Avatar de ${player.name}`} className="h-full w-full object-cover" /> : <span className="text-2xl">{player.avatar || '⚽'}</span>}</div>
                    <div className="min-w-0">
                      <p className="truncate font-display text-xs uppercase">{player.name}</p>
                      <p className="mt-1 font-mono text-[9px] text-ink/45">#{String(index + 1).padStart(3, '0')}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">{team ? <span className={`inline-block max-w-full truncate px-2 py-1 font-mono text-[9px] font-bold uppercase text-white ${team.color}`}>{team.name}</span> : <span className="font-mono text-xs text-ink/35">—</span>}</td>
                <td className="px-3 py-3 text-center font-mono text-sm font-bold tabular-nums">{player.goals || 0}</td>
                <td className="px-3 py-3 text-center font-mono text-sm font-bold tabular-nums">{player.assists || 0}</td>
                <td className="px-3 py-3 text-center font-mono text-sm font-bold tabular-nums">{player.matches || 0}</td>
              </tr>
            }) : <tr><td colSpan={5} className="px-4 py-12 text-center font-serif text-lg italic text-ink/55">Nenhum jogador cadastrado ainda. Utilize o cadastro individual para adicionar participantes.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>

    <section className="mt-7 grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-center"><div><p className="font-mono text-[9px] uppercase tracking-widest text-ink/50">Organização</p><p className="mt-1 font-serif text-base italic text-ink/65">Cadastre os participantes individualmente ou organize os jogadores já inscritos em clubes.</p></div><button onClick={onRegister} className="inline-flex items-center justify-center gap-2 border-2 border-ink bg-white px-4 py-4 font-mono text-[10px] font-bold uppercase tracking-widest shadow-[3px_3px_0_#181818]"><UserPlus size={15}/> Cadastro individual</button><button onClick={onGenerate} disabled={players.length < 2} className="inline-flex items-center justify-center gap-2 border-2 border-ink bg-pine px-5 py-4 font-mono text-[10px] font-bold uppercase tracking-widest text-white shadow-[4px_4px_0_#181818] disabled:opacity-40"><Dices size={16}/> Gerar times</button></section>
    <footer className="mt-8 flex flex-col justify-between gap-2 border-t border-ink/30 pt-3 font-mono text-[9px] uppercase tracking-[.15em] text-ink/50 sm:flex-row"><span>Estatísticas individuais</span><span>Elenco · Painel de acompanhamento</span></footer>
  </main>
}

function PeladaApp({ user, championship, signOut }) {
  const [players, setPlayers] = useState([])
  const [teams, setTeams] = useState([])
  const [screen, setScreen] = useState('registration')
  const [competitionFormat, setCompetitionFormat] = useState(null)

  function addPlayer(name, avatar) {
    setPlayers(old => [...old, { id: Date.now() + Math.random(), name, avatar, goals: 0, assists: 0, matches: 0, team: null }])
  }

  function confirmTeams(nextTeams) {
    setTeams(nextTeams)
    const playerTeams = new Map(nextTeams.flatMap(team => team.players.map(name => [name, team.id])))
    setPlayers(old => old.map(player => ({ ...player, team: playerTeams.get(player.name) ?? null })))
    setScreen('format')
  }

  function updatePlayerStats(match) {
    const participatingTeams = [match.a, match.b]
    const participatingNames = new Set(teams.filter(team => participatingTeams.includes(team.id)).flatMap(team => team.players))
    const goalCounts = new Map()
    const assistCounts = new Map()
    match.goals.forEach(goal => {
      goalCounts.set(goal.scorer, (goalCounts.get(goal.scorer) || 0) + 1)
      if (goal.assist) assistCounts.set(goal.assist, (assistCounts.get(goal.assist) || 0) + 1)
    })
    setPlayers(old => old.map(player => ({
      ...player,
      matches: (player.matches || 0) + (participatingNames.has(player.name) ? 1 : 0),
      goals: (player.goals || 0) + (goalCounts.get(player.name) || 0),
      assists: (player.assists || 0) + (assistCounts.get(player.name) || 0),
    })))
  }

  function confirmFormat(format) { setCompetitionFormat(format); setScreen('clubs') }
  const backToList = () => setScreen('players')

  let content
  if (screen === 'registration') content = <PlayerRegistration players={players} onAdd={addPlayer} onDone={backToList} />
  else if (screen === 'generate') content = <TeamGenerator players={players} onBack={backToList} onConfirm={confirmTeams} />
  else if (screen === 'format') content = <TournamentFormat onBack={() => setScreen('generate')} onContinue={confirmFormat} />
  else if (screen === 'clubs') content = teams.length ? <ClubsScreen teams={teams} format={competitionFormat} onBack={backToList} onMatches={() => setScreen(competitionFormat === 'rei-da-quadra' ? 'matches' : 'knockout-pending')} /> : <PlayerList players={players} teams={teams} onGenerate={() => setScreen('generate')} onRegister={() => setScreen('registration')} onNavigate={setScreen} />
  else if (screen === 'matches') content = teams.length >= 2 ? <MatchScreen teams={teams} onBack={() => setScreen('clubs')} onMatchCompleted={updatePlayerStats} /> : <main className="mx-auto max-w-3xl p-8"><p className="font-display text-3xl uppercase">Nenhum clube confirmado</p><p className="my-3 font-serif italic">Gere e confirme as equipes antes de iniciar os confrontos.</p><button onClick={() => setScreen('generate')} className="border-2 border-ink bg-pine px-4 py-3 font-mono text-xs font-bold uppercase text-white">Gerar times</button></main>
  else if (screen === 'knockout-pending') content = <main className="mx-auto min-h-screen max-w-3xl px-4 py-12"><div className="border-y-2 border-ink py-2 font-mono text-[10px] uppercase tracking-widest">Central da pelada · Formato selecionado</div><div className="mt-10 border-2 border-ink bg-white/60 p-6 shadow-[5px_5px_0_#181818]"><p className="font-mono text-[10px] uppercase tracking-widest text-carmim">Mata-mata</p><h1 className="mt-2 font-display text-4xl uppercase">Formato confirmado</h1><p className="mt-4 font-serif text-lg italic text-ink/65">As equipes estão prontas. A organização dos confrontos eliminatórios será conectada em uma próxima etapa, sem utilizar as regras do Rei da Quadra.</p><button onClick={() => setScreen('clubs')} className="mt-7 border-2 border-ink bg-ink px-5 py-3 font-mono text-[10px] font-bold uppercase tracking-widest text-white">Voltar aos clubes</button></div></main>
  else content = <PlayerList players={players} teams={teams} onGenerate={() => setScreen('generate')} onRegister={() => setScreen('registration')} onNavigate={setScreen} />

  const navItems = [
    { id: 'players', label: 'Central de jogadores', shortLabel: 'Jogadores', icon: Users },
    { id: 'registration', label: 'Cadastro', shortLabel: 'Cadastro', icon: UserPlus },
    { id: 'generate', label: 'Times', shortLabel: 'Times', icon: Dices },
    { id: 'clubs', label: 'Clubes', shortLabel: 'Clubes', icon: Shield },
    { id: 'matches', label: 'Central de confronto', shortLabel: 'Confrontos', icon: Trophy },
  ]

  return <div className="min-h-screen pb-[calc(88px+env(safe-area-inset-bottom))]">
    <div className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b-2 border-ink bg-[#E5E2DC] px-4 py-2 shadow-sm sm:px-8">
      <div className="min-w-0"><p className="font-mono text-[9px] uppercase tracking-widest text-ink/50">Painel do administrador</p><p className="truncate font-display text-xs uppercase sm:text-sm">{championship.name}</p></div>
      <div className="flex shrink-0 items-center gap-3"><span className="hidden max-w-[180px] truncate font-mono text-[9px] text-ink/55 sm:inline">{user.email}</span><button onClick={signOut} className="border border-ink px-3 py-2 font-mono text-[9px] font-bold uppercase tracking-wider hover:bg-white">Sair</button></div>
    </div>
    {content}
    <nav aria-label="Navegação principal" style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 9999, background: '#E5E2DC', borderTop: '2px solid #181818', boxShadow: '0 -4px 14px rgba(24,24,24,.18)', paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="mx-auto flex min-h-[68px] w-full max-w-5xl items-stretch overflow-x-auto overscroll-x-contain px-2 py-2 sm:px-4">
        {navItems.map(({ id, label, shortLabel, icon: Icon }) => {
          const active = screen === id || (id === 'clubs' && screen === 'knockout-pending') || (id === 'generate' && screen === 'format')
          return <button key={id} type="button" aria-label={label} aria-current={active ? 'page' : undefined} onClick={() => setScreen(id)} className={`flex min-w-[116px] flex-1 flex-row items-center justify-center gap-2 whitespace-nowrap border-r border-ink/10 px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-tight transition last:border-r-0 sm:min-w-0 sm:px-4 sm:text-xs ${active ? 'bg-ink text-white' : 'text-ink/75 hover:bg-white/70'}`}>
            <Icon size={19} strokeWidth={active ? 2.5 : 1.8} className="shrink-0"/>
            <span className="whitespace-nowrap">{shortLabel}</span>
          </button>
        })}
      </div>
    </nav>
  </div>
}


export default function App() {
  return <AuthGate>{({ user, championship, signOut }) => <PeladaApp user={user} championship={championship} signOut={signOut} />}</AuthGate>
}
