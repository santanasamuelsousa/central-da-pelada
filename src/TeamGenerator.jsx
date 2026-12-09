import { useMemo, useState } from 'react'
import { ArrowLeft, Dices, Shield, Users, Check, RefreshCw, Pencil } from 'lucide-react'

const COLORS = ['bg-pine', 'bg-carmim', 'bg-amber-700', 'bg-sky-800', 'bg-violet-800', 'bg-stone-700', 'bg-emerald-800', 'bg-orange-700']
const CRESTS = ['🛡️', '⚽', '🦅', '🐺', '🦁', '🔥', '⭐', '🏆', '🐂', '🐍', '🦈', '🐆']
const NAMES = ['ATLÉTICO','VASCO','ATLÉTICO','UNIÃO', 'REAL', 'INDEPENDENTE', 'NACIONAL', 'VILA NOVA','OPERÁRIO', 'ESTRELA', 'GUERREIROS', 'CENTRAL', 'FORÇA', 'FÊNIX', 'LENDÁRIOS', 'AURORA', 'OLÍMPIA', 'EXPRESSO']
const SUFFIXES = ['FC', 'EC', 'CLUBE', 'SPORT', 'UNITED', 'FÉ', 'TIME', 'DO POVO', 'DO BAIRRO', 'DO QUARTO', 'DO CAMPO', 'DO GINÁSIO', 'DO PARQUE', 'DO JARDIM', 'DA VILA', 'DA CIDADE']

function shuffle(items) {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

function makeName(used) {
  for (let attempt = 0; attempt < 40; attempt++) {
    const name = `${NAMES[Math.floor(Math.random() * NAMES.length)]} ${SUFFIXES[Math.floor(Math.random() * SUFFIXES.length)]}`.trim()
    if (!used.has(name)) { used.add(name); return name }
  }
  const fallback = `EQUIPE ${used.size + 1}`
  used.add(fallback)
  return fallback
}


function generateTeams(players, maxPlayers) {
  const rankPoints = { S: 4, A: 3, B: 2, C: 1 }

  const rankedPlayers = shuffle(players.map(player => ({
    ...player,
    player_rank: ['S', 'A', 'B', 'C'].includes(player.player_rank)
      ? player.player_rank
      : 'B',
  })))

  const count = Math.ceil(players.length / maxPlayers)

  const teams = Array.from({ length: count }, (_, index) => ({
    id: index < 26 ? String.fromCharCode(65 + index) : `T${index + 1}`,
    name: '',
    color: COLORS[index % COLORS.length],
    crest: CRESTS[Math.floor(Math.random() * CRESTS.length)],
    players: [],
    points: 0,
  }))

  const base = Math.floor(players.length / count)
  const extra = players.length % count

  teams.forEach((team, index) => {
    team.capacity = base + (index < extra ? 1 : 0)
  })

  // Separa os goleiros dos jogadores de linha.
  const goalkeepers = shuffle(
    rankedPlayers.filter(player => player.is_goalkeeper === true)
  )

  // Distribui primeiro um goleiro por equipe, quando possível.
  const teamsForGoalkeepers = shuffle(teams).slice(
    0,
    Math.min(goalkeepers.length, teams.length)
  )

  const assignedGoalkeepers = new Set()

  teamsForGoalkeepers.forEach((team, index) => {
    const goalkeeper = goalkeepers[index]

    team.players.push(goalkeeper)
    team.points += rankPoints[goalkeeper.player_rank]

    assignedGoalkeepers.add(goalkeeper)
  })

  // Os demais jogadores, incluindo goleiros excedentes,
  // entram na distribuição equilibrada por ranking.
  const remainingPlayers = rankedPlayers.filter(
    player => !assignedGoalkeepers.has(player)
  )

  const priorityPlayers = [
    ...shuffle(remainingPlayers.filter(p => p.player_rank === 'S')),
    ...shuffle(remainingPlayers.filter(p => p.player_rank === 'A')),
  ]

  const otherPlayers = shuffle(
    remainingPlayers.filter(
      p => p.player_rank === 'B' || p.player_rank === 'C'
    )
  )

  function distribute(player, avoidRepeatedRank = false) {
    const available = teams.filter(
      team => team.players.length < team.capacity
    )

    const withoutSameRank = available.filter(team =>
      !team.players.some(p => p.player_rank === player.player_rank)
    )

    const candidates = avoidRepeatedRank && withoutSameRank.length
      ? withoutSameRank
      : available

    const lowestPoints = Math.min(
      ...candidates.map(team => team.points)
    )

    const balanced = shuffle(
      candidates.filter(team => team.points === lowestPoints)
    )

    const selected = balanced[0]

    selected.players.push(player)
    selected.points += rankPoints[player.player_rank]
  }

  priorityPlayers.forEach(player => distribute(player, true))
  otherPlayers.forEach(player => distribute(player))

  const used = new Set()

  return teams.map(team => {
    const { points, capacity, ...result } = team

    return {
      ...result,
      players: team.players.map(player => player.name),
      name: makeName(used),
    }
  })
}

export default function TeamGenerator({ players, confirmedTeams = [], initialMaxPlayers = 5, onBack, onConfirm }) {
  const hasConfirmedTeams = Array.isArray(confirmedTeams) && confirmedTeams.length > 0
  const [maxPlayers, setMaxPlayers] = useState(() => Math.max(2, Number(initialMaxPlayers) || 5))
  const [teams, setTeams] = useState(() => hasConfirmedTeams ? confirmedTeams : generateTeams(players, Math.max(2, Number(initialMaxPlayers) || 5)))
  const [isNewDraw, setIsNewDraw] = useState(!hasConfirmedTeams)
  const [editing, setEditing] = useState(null)
  const count = Math.ceil(players.length / maxPlayers)
  const sizes = useMemo(() => {
    const base = Math.floor(players.length / count)
    const extra = players.length % count
    return `${base + (extra ? 1 : 0)} jogadores por equipe${extra ? ` (e ${base} em ${count - extra} equipe${count - extra > 1 ? 's' : ''})` : ''}`
  }, [players.length, count])

  function regenerate() { setTeams(generateTeams(players, maxPlayers)); setIsNewDraw(true); setEditing(null) }
  function changeLimit(value) {
    const next = Math.max(2, Math.min(20, Math.floor(Number(value) || 2)))
    setMaxPlayers(next)
    setTeams(generateTeams(players, next))
    setIsNewDraw(true)
    setEditing(null)
  }
  function renameTeam(id, name) { setTeams(old => old.map(team => team.id === id ? { ...team, name } : team)) }

  return <main className="mx-auto min-h-screen w-full max-w-5xl px-4 py-8 sm:px-8 sm:py-12">
    <header className="mb-8">
      <div className="flex items-center justify-between border-y-2 border-ink py-2 font-mono text-[10px] uppercase tracking-[.22em]"><span>Central da pelada · Formação</span><span>Etapa 03</span></div>
      <button onClick={onBack} className="mt-5 inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest text-ink/60 hover:text-ink"><ArrowLeft size={15}/> Voltar ao elenco</button>
      <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="mb-2 font-mono text-[10px] uppercase tracking-[.25em] text-ink/55">Sorteio de equipes</p><h1 className="font-display text-4xl uppercase leading-[.95] sm:text-6xl">Gerar<br className="sm:hidden"/> times</h1><p className="mt-3 font-serif text-xl italic text-ink/70">Uma divisão aleatória, equilibrada e pronta para jogar.</p></div><div className="border-2 border-ink bg-white/50 px-4 py-3 shadow-[3px_3px_0_#181818]"><p className="font-mono text-[9px] uppercase tracking-widest text-ink/50">Jogadores no sorteio</p><p className="font-display text-4xl">{players.length.toString().padStart(2, '0')}</p></div></div>
    </header>

    <section className="mb-6 grid gap-4 border-2 border-ink bg-[#D7D2C8] p-4 shadow-[4px_4px_0_#181818] sm:grid-cols-[1fr_auto] sm:items-end sm:p-5">
      <div><label htmlFor="maxPlayers" className="mb-2 block font-mono text-[10px] font-bold uppercase tracking-widest">Máximo de jogadores por time</label><div className="flex items-center gap-3"><input id="maxPlayers" type="number" min="2" max="20" step="1" value={maxPlayers} onChange={e => changeLimit(e.target.value)} className="w-24 border-2 border-ink bg-white px-3 py-2 font-display text-2xl outline-none focus:shadow-[3px_3px_0_#181818]"/><span className="font-mono text-[10px] uppercase text-ink/55">jogadores</span></div><p className="mt-2 font-mono text-[9px] uppercase tracking-wider text-ink/55">A quantidade de equipes é calculada automaticamente.</p></div>
      <div className="sm:text-right"><p className="font-mono text-[9px] uppercase tracking-widest text-ink/50">Resultado previsto</p><p className="font-display text-4xl">{count.toString().padStart(2, '0')} <span className="text-xl">TIMES</span></p><p className="font-mono text-[9px] uppercase text-ink/55">{sizes}</p></div>
    </section>

    <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><p className="font-mono text-[9px] uppercase tracking-[.2em] text-ink/50">{isNewDraw ? 'Prévia do sorteio' : 'Distribuição atual'}</p><h2 className="font-display text-2xl uppercase sm:text-3xl">{isNewDraw ? 'Equipes formadas' : 'Equipes confirmadas'}</h2></div><button onClick={regenerate} className="inline-flex w-fit items-center gap-2 border-2 border-ink bg-white/60 px-3 py-2 font-mono text-[9px] font-bold uppercase tracking-widest shadow-[2px_2px_0_#181818] hover:bg-white"><RefreshCw size={14}/> Sortear novamente</button></div>
    <section className="grid gap-4 sm:grid-cols-2">
      {teams.map((team, index) => <article key={team.id} className="overflow-hidden border-2 border-ink bg-white/65 shadow-[4px_4px_0_#181818]">
        <div className="flex items-center gap-3 border-b-2 border-ink bg-[#D7D2C8] p-3"><div className={`flex h-14 w-14 shrink-0 items-center justify-center border-2 border-ink text-3xl text-white ${team.color}`}><span>{team.crest}</span></div><div className="min-w-0 flex-1"><p className="font-mono text-[9px] uppercase tracking-widest text-ink/50">Equipe {String(index + 1).padStart(2, '0')}</p>{editing === team.id ? <input autoFocus value={team.name} onChange={e => renameTeam(team.id, e.target.value.toLocaleUpperCase('pt-BR'))} onBlur={() => setEditing(null)} onKeyDown={e => e.key === 'Enter' && setEditing(null)} className="mt-1 w-full border-b-2 border-ink bg-transparent font-display text-sm uppercase outline-none"/> : <button onClick={() => setEditing(team.id)} className="mt-1 flex max-w-full items-center gap-2 text-left font-display text-lg uppercase"><span className="truncate">{team.name}</span><Pencil size={13} className="shrink-0 text-ink/40"/></button>}</div><span className="font-mono text-xs font-bold">{team.players.length}/{maxPlayers}</span></div>
        <ol className="grid grid-cols-1 gap-0 px-4 py-2">{team.players.map((name, i) => <li key={`${team.id}-${name}`} className="flex items-center gap-3 border-b border-ink/10 py-2 last:border-0"><span className="font-mono text-[9px] text-ink/35">{String(i + 1).padStart(2, '0')}</span><span className="font-display text-xs uppercase">{name}</span></li>)}</ol>
      </article>)}
    </section>
    <div className="mt-7 flex flex-col justify-between gap-3 border-t-2 border-ink pt-5 sm:flex-row sm:items-center"><p className="max-w-xl font-serif text-sm italic text-ink/60">A distribuição é totalmente aleatória. Nenhuma equipe ultrapassa o limite escolhido e a diferença entre os elencos é de, no máximo, um jogador.</p><button onClick={() => onConfirm(teams.map(team => ({ ...team, name: team.name.trim() || `EQUIPE ${team.id}` })), maxPlayers)} disabled={teams.length < 2 || players.length < 2} className="inline-flex items-center justify-center gap-2 border-2 border-ink bg-pine px-5 py-4 font-mono text-[10px] font-bold uppercase tracking-widest text-white shadow-[4px_4px_0_#181818] disabled:cursor-not-allowed disabled:opacity-40"><Check size={16}/> Confirmar equipes</button></div>
  </main>
}
