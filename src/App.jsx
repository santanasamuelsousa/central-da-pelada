import { useEffect, useMemo, useState } from 'react'
import { supabase } from './supabase'
import { Search, Users, Goal, Footprints, Shield, Trophy, Dices, UserPlus, CalendarCheck, ShieldCheck, Copy, Share2, Trash2, Award } from 'lucide-react'
import MatchScreen from './MatchScreen'
import TeamGenerator from './TeamGenerator'
import ClubsScreen from './ClubsScreen'
import PlayerRegistration from './PlayerRegistration'
import TournamentFormat from './TournamentFormat'
import AuthGate from './AuthGate'


function PlayerList({ players, teams, onGenerate, onNavigate, onRegister, onDeletePlayer, onUpdatePlayerRank, onUpdatePlayerGoalkeeper }) {
  const [search, setSearch] = useState('')
  const filteredPlayers = useMemo(() => players.filter(player => player.name.toLocaleLowerCase('pt-BR').includes(search.toLocaleLowerCase('pt-BR'))), [players, search])
  // A composição confirmada dos clubes é a fonte oficial da associação jogador-clube.
  // Assim, renomes e novos sorteios refletem automaticamente na tabela do elenco.
  const teamByPlayerName = Object.fromEntries(teams.flatMap(team => team.players.map(playerName => [playerName, team])))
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
        <table className="w-full min-w-[780px] border-collapse text-left">
          <thead>
            <tr className="border-b-2 border-ink bg-[#E5E2DC]">
              <th scope="col" className="w-[34%] px-5 py-3 font-mono text-[10px] font-bold uppercase tracking-wider">Nome do jogador</th>
              <th scope="col" className="px-3 py-3 text-center font-mono text-[10px] font-bold uppercase tracking-wider">Posição</th>
              <th scope="col" className="w-[28%] px-4 py-3 font-mono text-[10px] font-bold uppercase tracking-wider">Clube</th>
              <th scope="col" className="w-[12%] px-3 py-3 text-center font-mono text-[10px] font-bold uppercase tracking-wider">Gols</th>
              <th scope="col" className="w-[14%] px-3 py-3 text-center font-mono text-[10px] font-bold uppercase tracking-wider">Assistências</th>
              <th scope="col" className="w-[12%] px-3 py-3 text-center font-mono text-[10px] font-bold uppercase tracking-wider">Jogos</th>
              <th scope="col" className="w-[8%] px-3 py-3 text-center font-mono text-[10px] font-bold uppercase tracking-wider">Ação</th>
            </tr>
          </thead>
          <tbody>
            {filteredPlayers.length ? filteredPlayers.map((player, index) => {
              const team = teamByPlayerName[player.name]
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
                <td className="px-3 py-3 text-center">
  <select
    value={player.is_goalkeeper ? 'goalkeeper' : 'line'}
    onChange={event =>
      onUpdatePlayerGoalkeeper(player, event.target.value === 'goalkeeper')
    }
    aria-label={`Posição de ${player.name}`}
    className="border border-ink/25 bg-white px-2 py-2 font-mono text-[10px] font-bold uppercase outline-none"
  >
    <option value="line">Linha</option>
    <option value="goalkeeper">Goleiro</option>
  </select>
</td>
                <td className="px-4 py-3">{team ? <span className={`inline-block max-w-full truncate px-2 py-1 font-mono text-[9px] font-bold uppercase text-white ${team.color}`}>{team.name}</span> : <span className="font-mono text-xs text-ink/35">—</span>}</td>
                <td className="px-3 py-3 text-center font-mono text-sm font-bold tabular-nums">{player.goals || 0}</td>
                <td className="px-3 py-3 text-center font-mono text-sm font-bold tabular-nums">{player.assists || 0}</td>
                <td className="px-3 py-3 text-center font-mono text-sm font-bold tabular-nums">{player.matches || 0}</td>
<td className="px-3 py-3 text-center">
  <div className="flex items-center justify-center gap-2">
    <label className="inline-flex items-center gap-1 border border-ink/25 bg-white px-2 py-2" title="Classificação do jogador">
      <Award size={15} className="text-ink/60" />
      <select
        value={player.player_rank || 'B'}
        onChange={event => onUpdatePlayerRank(player, event.target.value)}
        aria-label={`Classificação de ${player.name}`}
        className="w-12 bg-transparent font-mono text-xs font-bold outline-none"
      >
        <option value="S">S</option>
        <option value="A">A</option>
        <option value="B">B</option>
        <option value="C">C</option>
      </select>
    </label>

    <button
      type="button"
      onClick={() => onDeletePlayer(player)}
      title={`Excluir ${player.name}`}
      aria-label={`Excluir ${player.name}`}
      className="inline-flex items-center justify-center border border-carmim/40 p-2 text-carmim transition hover:bg-carmim hover:text-white"
    >
      <Trash2 size={16} />
    </button>
  </div>


</td>
              </tr>
            }) : <tr><td colSpan={6} className="px-4 py-12 text-center font-serif text-lg italic text-ink/55">Nenhum jogador cadastrado ainda. Utilize o cadastro individual para adicionar participantes.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>

    <section className="mt-7 grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-center"><div><p className="font-mono text-[9px] uppercase tracking-widest text-ink/50">Organização</p><p className="mt-1 font-serif text-base italic text-ink/65">Cadastre os participantes individualmente ou organize os jogadores já inscritos em clubes.</p></div><button onClick={onRegister} className="inline-flex items-center justify-center gap-2 border-2 border-ink bg-white px-4 py-4 font-mono text-[10px] font-bold uppercase tracking-widest shadow-[3px_3px_0_#181818]"><UserPlus size={15}/> Cadastro individual</button><button onClick={onGenerate} disabled={players.length < 2} className="inline-flex items-center justify-center gap-2 border-2 border-ink bg-pine px-5 py-4 font-mono text-[10px] font-bold uppercase tracking-widest text-white shadow-[4px_4px_0_#181818] disabled:opacity-40"><Dices size={16}/> Gerar times</button></section>
    <footer className="mt-8 flex flex-col justify-between gap-2 border-t border-ink/30 pt-3 font-mono text-[9px] uppercase tracking-[.15em] text-ink/50 sm:flex-row"><span>Estatísticas individuais</span><span>Elenco · Painel de acompanhamento</span></footer>
  </main>
}


function RoomInvitePanel({ inviteUrl }) {
  const [feedback, setFeedback] = useState('')

  async function copyLink() {
    if (!inviteUrl) return
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(inviteUrl)
      } else {
        const field = document.createElement('textarea')
        field.value = inviteUrl
        field.setAttribute('readonly', '')
        field.style.position = 'fixed'
        field.style.opacity = '0'
        document.body.appendChild(field)
        field.select()
        const copied = document.execCommand('copy')
        document.body.removeChild(field)
        if (!copied) throw new Error('Falha ao copiar')
      }
      setFeedback('Link copiado. Compartilhe a senha da sala separadamente.')
    } catch {
      setFeedback('Não foi possível copiar automaticamente. Selecione e copie o link acima.')
    }
  }

  async function shareLink() {
    if (!inviteUrl) return
    if (!navigator.share) {
      await copyLink()
      return
    }
    try {
      await navigator.share({
        title: 'Convite para a Central da Pelada',
        text: 'Acompanhe a pelada. A senha da sala será enviada separadamente.',
        url: inviteUrl,
      })
      setFeedback('Convite compartilhado.')
    } catch (error) {
      if (error?.name !== 'AbortError') setFeedback('Não foi possível abrir o compartilhamento. Você pode copiar o link.')
    }
  }

  return <section className="mx-auto mb-6 w-full max-w-6xl border-2 border-ink bg-[#D7D2C8] p-4 shadow-[4px_4px_0_#181818] sm:p-5">
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div className="min-w-0"><p className="font-mono text-[9px] font-bold uppercase tracking-[.2em] text-pine">Convite para participantes</p><h2 className="mt-1 font-display text-xl uppercase sm:text-2xl">Compartilhe esta sala</h2><p className="mt-1 font-serif text-sm italic text-ink/65">Envie o link para que outras pessoas acompanhem a pelada. A senha deve ser compartilhada separadamente.</p></div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <button type="button" onClick={copyLink} disabled={!inviteUrl} className="inline-flex items-center justify-center gap-2 border-2 border-ink bg-white px-3 py-3 font-mono text-[9px] font-bold uppercase tracking-widest shadow-[2px_2px_0_#181818] disabled:cursor-not-allowed disabled:opacity-40"><Copy size={14}/> Copiar link</button>
        <button type="button" onClick={shareLink} disabled={!inviteUrl} className="inline-flex items-center justify-center gap-2 border-2 border-ink bg-ink px-3 py-3 font-mono text-[9px] font-bold uppercase tracking-widest text-white shadow-[2px_2px_0_#C81E1E] disabled:cursor-not-allowed disabled:opacity-40"><Share2 size={14}/> Compartilhar</button>
      </div>
    </div>
    {inviteUrl ? <input aria-label="Link público da sala" readOnly value={inviteUrl} onFocus={event => event.target.select()} className="mt-4 w-full min-w-0 border-2 border-ink bg-white px-3 py-3 font-mono text-[10px] text-ink outline-none sm:text-xs"/> : <p className="mt-4 border border-carmim/40 bg-carmim/10 p-3 font-mono text-[10px] text-carmim">O código público desta sala não foi encontrado. Atualize a página ou confira o cadastro do campeonato.</p>}
    {feedback && <p role="status" aria-live="polite" className="mt-2 font-mono text-[9px] font-bold uppercase text-pine">{feedback}</p>}
  </section>
}

function PeladaApp({ user, championship, signOut }) {
  const [players, setPlayers] = useState([])
  const [teams, setTeams] = useState([])
  const [teamMaxPlayers, setTeamMaxPlayers] = useState(5)
  const [screen, setScreen] = useState('players')
  const [competitionFormat, setCompetitionFormat] = useState(null)
  const [matchState, setMatchState] = useState(null)
  const [knockoutState, setKnockoutState] = useState(null)
  const [loadingData, setLoadingData] = useState(true)
  const [saveStatus, setSaveStatus] = useState('Carregando campeonato...')
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let active = true
    async function load() {
      const { data, error } = await supabase.from('tournament_state')
        .select('current_match').eq('championship_id', championship.id).maybeSingle()
      if (!active) return
      if (error) { setLoadError(`Não foi possível recuperar os dados: ${error.message}`); setLoadingData(false); return }
      const snapshot = data?.current_match?.app_snapshot
          const snapshotPlayers = Array.isArray(snapshot?.players)
        ? snapshot.players
        : []

      const { data: registeredPlayers, error: playersError } = await supabase
        .from('players')
       .select('id, participant_user_id, name, avatar, goals, assists, matches, club_id, player_rank, is_goalkeeper')
        .eq('championship_id', championship.id)

      if (playersError) {
        setLoadError(`Não foi possível carregar os jogadores visitantes: ${playersError.message}`)
        setLoadingData(false)
        return
      }

      const visitorPlayers = (registeredPlayers || []).map(player => ({
        ...player,
        team: null,
      }))

      const combinedPlayers = [
        ...snapshotPlayers,
        ...visitorPlayers.filter(
          visitor => !snapshotPlayers.some(player => player.id === visitor.id)
        ),
      ]

      setPlayers(combinedPlayers)

      if (snapshot) {
        const restoredTeams = Array.isArray(snapshot.teams) ? snapshot.teams : []
        setTeams(restoredTeams)
        const inferredLimit = restoredTeams.length
          ? Math.max(2, ...restoredTeams.map(team => Array.isArray(team.players) ? team.players.length : 0))
          : 5
        setTeamMaxPlayers(Number(snapshot.teamMaxPlayers) || inferredLimit)
        setCompetitionFormat(snapshot.competitionFormat || null)
        setKnockoutState(snapshot.knockoutState || null)
        setMatchState(snapshot.matchState || null)
        setScreen(snapshot.screen || 'players')
      }
      setLoadingData(false)
      setSaveStatus(snapshot ? 'Dados recuperados do banco' : 'Novo campeonato — pronto para cadastrar')
    }
    load()
    return () => { active = false }
  }, [championship.id])

    useEffect(() => {
    const channel = supabase
      .channel(`admin-players-${championship.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'players',
          filter: `championship_id=eq.${championship.id}`,
        },
        async () => {
          const { data, error } = await supabase
            .from('players')
           .select('id, participant_user_id, name, avatar, goals, assists, matches, club_id, player_rank, is_goalkeeper')
            .eq('championship_id', championship.id)
            .not('participant_user_id', 'is', null)

          if (error) {
            console.error('Erro ao atualizar jogadores visitantes:', error.message)
            return
          }

          const visitors = (data || []).map(player => ({
            ...player,
            team: null,
          }))

          setPlayers(current => [
            ...current.filter(player => !visitors.some(visitor => visitor.id === player.id) &&
              !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(player.id)),
            ...visitors,
          ])
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [championship.id])

  useEffect(() => {
    if (loadingData || loadError) return
    setSaveStatus('Salvando...')
    const timer = window.setTimeout(async () => {
      const snapshot = {
  version: 2,
  players,
  teams,
  teamMaxPlayers,
  competitionFormat,
  matchState,
  knockoutState,
  screen
}
      const { data: existing, error: readError } = await supabase.from('tournament_state')
        .select('queue, current_match, holder_club_id, standings, rank_before')
        .eq('championship_id', championship.id).maybeSingle()
      if (readError) { setSaveStatus(`Erro ao consultar: ${readError.message}`); return }
      const current = existing?.current_match && typeof existing.current_match === 'object' ? existing.current_match : {}
      const { error } = await supabase.from('tournament_state').upsert({
        championship_id: championship.id,
        queue: existing?.queue || [],
        current_match: { ...current, app_snapshot: snapshot },
        holder_club_id: existing?.holder_club_id || null,
        standings: existing?.standings || [],
        rank_before: existing?.rank_before || null,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'championship_id' })
      setSaveStatus(error ? `Falha ao salvar: ${error.message}` : 'Todas as alterações salvas')
    }, 700)
    return () => window.clearTimeout(timer)
  }, [players, teams, teamMaxPlayers, competitionFormat, matchState, screen, loadingData, loadError, championship.id])

function addPlayer(name, avatar, isGoalkeeper = false) {
  setPlayers(old => [...old, {
    id: `player-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,
    name,
    avatar,
    is_goalkeeper: isGoalkeeper,
    goals: 0,
    assists: 0,
    matches: 0,
    player_rank: 'B',
    team: null
  }])
}
  async function updatePlayerRank(player, rank) {
  const validRanks = ['S', 'A', 'B', 'C']
  if (!validRanks.includes(rank)) return

  const isDatabasePlayer =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(player.id)

  if (isDatabasePlayer) {
    const { error } = await supabase
      .from('players')
      .update({ player_rank: rank })
      .eq('id', player.id)
      .eq('championship_id', championship.id)

    if (error) {
      window.alert(`Não foi possível salvar a classificação: ${error.message}`)
      return
    }
  }

  setPlayers(old =>
    old.map(p =>
      p.id === player.id ? { ...p, player_rank: rank } : p
    )
  )
}

async function updatePlayerGoalkeeper(player, isGoalkeeper) {
  const isDatabasePlayer =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(player.id)

  if (isDatabasePlayer) {
    const { error } = await supabase
      .from('players')
      .update({ is_goalkeeper: isGoalkeeper })
      .eq('id', player.id)
      .eq('championship_id', championship.id)

    if (error) {
      window.alert(`Não foi possível salvar a posição: ${error.message}`)
      return
    }
  }

  setPlayers(old =>
    old.map(p =>
      p.id === player.id
        ? { ...p, is_goalkeeper: isGoalkeeper }
        : p
    )
  )
}

  async function removePlayer(player) {
  const confirmed = window.confirm(
    `Excluir ${player.name} definitivamente?\n\n` +
    'Isso também removerá seus gols e assistências do histórico, ' +
    'recalculará os placares e atualizará a classificação.\n\n' +
    'Essa ação não poderá ser desfeita.'
  )

   if (!confirmed) return

  // IDs UUID identificam jogadores cadastrados na tabela do Supabase.
  const isDatabasePlayer =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(player.id)

  if (isDatabasePlayer) {
    const { error } = await supabase
      .from('players')
      .delete()
      .eq('id', player.id)
      .eq('championship_id', championship.id)

    if (error) {
      window.alert(`Não foi possível excluir o jogador do banco: ${error.message}`)
      return
    }
  }

  const playerName = player.name

  // Remove o jogador das escalações.
  const updatedTeams = teams.map(team => ({
    ...team,
    players: (team.players || []).filter(name => name !== playerName),
  }))

  // Remove gols marcados e assistências dadas nas partidas concluídas.
  const updatedHistory = (matchState?.history || []).map(match => {
    if (!Array.isArray(match.goals)) return match

    const remainingGoals = match.goals.filter(
      goal => goal.scorer !== playerName && goal.assist !== playerName
    )

    const scoreA = remainingGoals.filter(goal => goal.team === match.a).length
    const scoreB = remainingGoals.filter(goal => goal.team === match.b).length
    const draw = scoreA === scoreB

    // Em caso de empate, preserva o desempate anteriormente registrado.
    const winner = draw
      ? (match.penaltyWinner || match.winner)
      : (scoreA > scoreB ? match.a : match.b)

    const loser = winner === match.a ? match.b : match.a

    return {
      ...match,
      goals: remainingGoals,
      scoreA,
      scoreB,
      draw,
      winner,
      loser,
    }
  })

  // Remove os registros do jogador da partida que ainda está acontecendo.
  const updatedCurrentGoals = (matchState?.goals || []).filter(
    goal => goal.scorer !== playerName && goal.assist !== playerName
  )

  // Reconstrói a classificação usando o histórico atualizado.
  const updatedStats = Object.fromEntries(
    updatedTeams.map(team => [
      team.id,
      {
        played: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        gf: 0,
        ga: 0,
        points: 0,
        previousRank: null,
      },
    ])
  )

  updatedHistory.forEach(match => {
    const a = updatedStats[match.a]
    const b = updatedStats[match.b]

    if (!a || !b) return

    const scoreA = Number(match.scoreA) || 0
    const scoreB = Number(match.scoreB) || 0

    a.played++
    b.played++

    a.gf += scoreA
    a.ga += scoreB
    b.gf += scoreB
    b.ga += scoreA

    if (match.draw) {
      a.draws++
      b.draws++
      a.points++
      b.points++
    } else {
      const winner = [match.a, match.b].includes(match.winner)
        ? match.winner
        : (scoreA > scoreB ? match.a : match.b)

      const loser = winner === match.a ? match.b : match.a

      updatedStats[winner].wins++
      updatedStats[winner].points += 3
      updatedStats[loser].losses++
    }
  })

  // Recalcula os dados individuais de todos os jogadores restantes.
  const teamByPlayerName = Object.fromEntries(
    updatedTeams.flatMap(team =>
      team.players.map(name => [name, team.id])
    )
  )

  setPlayers(old =>
    old
      .filter(p => p.id !== player.id)
      .map(p => {
        let goals = 0
        let assists = 0
        let matches = 0

        updatedHistory.forEach(match => {
          const participating = [match.a, match.b].some(teamId =>
            updatedTeams.find(team => team.id === teamId)?.players.includes(p.name)
          )

          if (participating) matches++

          ;(match.goals || []).forEach(goal => {
            if (goal.scorer === p.name) goals++
            if (goal.assist === p.name) assists++
          })
        })

        return {
          ...p,
          goals,
          assists,
          matches,
          team: teamByPlayerName[p.name] ?? null,
        }
      })
  )

  setTeams(updatedTeams)

  if (matchState) {
    setMatchState(old => ({
      ...old,
      goals: updatedCurrentGoals,
      history: updatedHistory,
      stats: updatedStats,
      rankBefore: null,
    }))
  }
}

  function confirmTeams(nextTeams, maxPlayers) {
    setTeams(nextTeams)
    setTeamMaxPlayers(Number(maxPlayers) || 5)
    const playerTeams = new Map(nextTeams.flatMap(team => team.players.map(name => [name, team.id])))
    setPlayers(old => old.map(player => ({ ...player, team: playerTeams.get(player.name) ?? null })))
    setMatchState(null)
    setKnockoutState(null)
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

  if (loadingData) return <main className="flex min-h-screen items-center justify-center p-6"><div className="paper-card p-6 font-mono text-xs uppercase">Recuperando dados do campeonato...</div></main>
  if (loadError) return <main className="flex min-h-screen items-center justify-center p-6"><div className="paper-card max-w-xl p-6"><h1 className="font-display text-2xl uppercase">Não foi possível carregar</h1><p className="mt-3 font-mono text-xs text-carmim">{loadError}</p><button onClick={() => window.location.reload()} className="mt-4 border-2 border-ink px-4 py-3 font-mono text-xs uppercase">Tentar novamente</button></div></main>

  let content
  if (screen === 'registration') content = <PlayerRegistration players={players} onAdd={addPlayer} onDone={backToList} />
  else if (screen === 'generate') content = <TeamGenerator players={players} confirmedTeams={teams} initialMaxPlayers={teamMaxPlayers} onBack={backToList} onConfirm={confirmTeams} />
  else if (screen === 'format') content = <TournamentFormat onBack={() => setScreen('generate')} onContinue={confirmFormat} />
  else if (screen === 'clubs') content = teams.length ? <ClubsScreen teams={teams} format={competitionFormat} onBack={backToList} onMatches={() => setScreen(competitionFormat === 'rei-da-quadra' ? 'matches' : 'knockout-pending')} /> : <PlayerList players={players} teams={teams} onDeletePlayer={removePlayer} onGenerate={() => setScreen('generate')} onRegister={() => setScreen('registration')} onNavigate={setScreen} onUpdatePlayerRank={updatePlayerRank} onUpdatePlayerGoalkeeper={updatePlayerGoalkeeper}/>
  else if (screen === 'matches') content = teams.length >= 2 ? <MatchScreen key={teams.map(t => `${t.id}:${t.players.join(',')}`).join('|')} teams={teams} initialState={matchState} onStateChange={setMatchState} onBack={() => setScreen('clubs')} onMatchCompleted={updatePlayerStats} /> : <main className="mx-auto max-w-3xl p-8"><p className="font-display text-3xl uppercase">Nenhum clube confirmado</p><p className="my-3 font-serif italic">Gere e confirme as equipes antes de iniciar os confrontos.</p><button onClick={() => setScreen('generate')} className="border-2 border-ink bg-pine px-4 py-3 font-mono text-xs font-bold uppercase text-white">Gerar times</button></main>
  else if (screen === 'knockout-pending') content = <main className="mx-auto min-h-screen max-w-3xl px-4 py-12"><div className="border-y-2 border-ink py-2 font-mono text-[10px] uppercase tracking-widest">Central da pelada · Formato selecionado</div><div className="mt-10 border-2 border-ink bg-white/60 p-6 shadow-[5px_5px_0_#181818]"><p className="font-mono text-[10px] uppercase tracking-widest text-carmim">Mata-mata</p><h1 className="mt-2 font-display text-4xl uppercase">Formato confirmado</h1><p className="mt-4 font-serif text-lg italic text-ink/65">As equipes estão prontas. A organização dos confrontos eliminatórios será conectada em uma próxima etapa, sem utilizar as regras do Rei da Quadra.</p><button onClick={() => setScreen('clubs')} className="mt-7 border-2 border-ink bg-ink px-5 py-3 font-mono text-[10px] font-bold uppercase tracking-widest text-white">Voltar aos clubes</button></div></main>
  else content = <PlayerList players={players} teams={teams} onDeletePlayer={removePlayer} onGenerate={() => setScreen('generate')} onRegister={() => setScreen('registration')} onNavigate={setScreen} onUpdatePlayerRank={updatePlayerRank} onUpdatePlayerGoalkeeper={updatePlayerGoalkeeper} />

  const navItems = [
    { id: 'players', label: 'Central de jogadores', shortLabel: 'Jogadores', icon: Users },
    { id: 'registration', label: 'Cadastro', shortLabel: 'Cadastro', icon: UserPlus },
    { id: 'generate', label: 'Times', shortLabel: 'Times', icon: Dices },
    { id: 'clubs', label: 'Clubes', shortLabel: 'Clubes', icon: Shield },
    { id: 'matches', label: 'Central de confronto', shortLabel: 'Confrontos', icon: Trophy },
  ]

  const inviteUrl = championship.public_code ? `${window.location.origin}/?sala=${encodeURIComponent(championship.public_code)}` : ''

  return <div className="min-h-screen pb-[calc(88px+env(safe-area-inset-bottom))]">
    <div className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b-2 border-ink bg-[#E5E2DC] px-4 py-2 shadow-sm sm:px-8">
      <div className="min-w-0"><p className="font-mono text-[9px] uppercase tracking-widest text-ink/50">Painel do administrador</p><p className="truncate font-display text-xs uppercase sm:text-sm">{championship.name}</p></div>
      <div className="flex shrink-0 items-center gap-3"><span className="hidden max-w-[180px] truncate font-mono text-[9px] text-ink/55 sm:inline">{saveStatus}</span><span className="hidden max-w-[180px] truncate font-mono text-[9px] text-ink/55 sm:inline">{user.email}</span><button onClick={signOut} className="border border-ink px-3 py-2 font-mono text-[9px] font-bold uppercase tracking-wider hover:bg-white">Sair</button></div>
    </div>
    {screen === 'matches' && <RoomInvitePanel inviteUrl={inviteUrl} />}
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
