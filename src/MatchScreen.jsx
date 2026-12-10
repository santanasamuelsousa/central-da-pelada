import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDown, ArrowUp, ArrowLeft, Check, ChevronDown, ClipboardList, Goal,
  Pencil, Plus, RotateCcw, Trophy, Trash2, X, Clock3, Users
} from 'lucide-react'

const INITIAL_TEAMS = [
  { id: 'A', name: 'ATLÉTICO DA VILA', color: 'bg-pine', players: ['Marcos', 'Rodrigo', 'André', 'Caio', 'Bruno'] },
  { id: 'B', name: 'UNIÃO FC', color: 'bg-carmim', players: ['Gabriel', 'Felipe', 'Lucas', 'Pedro', 'Rafael'] },
  { id: 'C', name: 'REAL CENTRAL', color: 'bg-amber-700', players: ['Diego', 'Matheus', 'João', 'Vitor', 'Daniel'] },
  { id: 'D', name: 'OS INVENCÍVEIS', color: 'bg-sky-800', players: ['Thiago', 'Ruan', 'Eduardo', 'Renan', 'Igor'] },
]

const makeStats = (teams) => Object.fromEntries(teams.map(t => [t.id, {
  played: 0, wins: 0, draws: 0, losses: 0, gf: 0, ga: 0, points: 0, previousRank: null
}]))

function GoalModal({ team, teams, onClose, onSave, editingGoal }) {
  const roster = teams.find(t => t.id === team)?.players ?? []
  const [scorer, setScorer] = useState(editingGoal?.scorer ?? '')
  const [assist, setAssist] = useState(editingGoal?.assist || 'none')

  function submit(event) {
    event.preventDefault()
    if (!scorer) return
    onSave({ id: editingGoal?.id, team, scorer, assist: assist === 'none' ? '' : assist })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <form onSubmit={submit} className="w-full max-w-md border-2 border-ink bg-[#E5E2DC] p-5 shadow-[8px_8px_0_#181818]">
        <div className="mb-5 flex items-start justify-between border-b-2 border-ink pb-4">
          <div><p className="font-mono text-[9px] uppercase tracking-widest text-ink/50">Súmula · Registro individual</p><h2 className="font-display text-3xl uppercase">{editingGoal ? 'Editar gol' : 'Adicionar gol'}</h2></div>
          <button type="button" onClick={onClose} className="p-2 hover:bg-ink/10"><X size={18}/></button>
        </div>
        <p className="mb-4 border border-ink/20 bg-white/50 p-3 font-display text-sm uppercase">{teams.find(t => t.id === team)?.name}</p>
        <label className="mb-2 block font-mono text-[10px] font-bold uppercase tracking-widest">Autor do gol *</label>
        <div className="relative mb-5">
          <select required value={scorer} onChange={e => setScorer(e.target.value)} className="w-full appearance-none border-2 border-ink bg-white/80 p-3 pr-9 font-mono text-xs">
            <option value="">Selecionar jogador</option>{roster.map(p => <option key={p}>{p}</option>)}
          </select><ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" size={16}/>
        </div>
        <label className="mb-2 block font-mono text-[10px] font-bold uppercase tracking-widest">Assistência (opcional)</label>
        <div className="relative mb-6">
          <select value={assist} onChange={e => setAssist(e.target.value)} className="w-full appearance-none border-2 border-ink bg-white/80 p-3 pr-9 font-mono text-xs">
            <option value="none">Sem assistência</option>{roster.filter(p => p !== scorer).map(p => <option key={p}>{p}</option>)}
          </select><ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" size={16}/>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={onClose} className="border-2 border-ink p-3 font-mono text-[10px] font-bold uppercase">Cancelar</button>
          <button className="border-2 border-ink bg-pine p-3 font-mono text-[10px] font-bold uppercase text-white"><Check size={14} className="mr-2 inline"/>Salvar gol</button>
        </div>
      </form>
    </div>
  )
}

function PenaltyModal({ teams, match, onConfirm, onClose }) {
  const [a, setA] = useState('0')
  const [b, setB] = useState('0')
  const teamA = teams.find(t => t.id === match.a)
  const teamB = teams.find(t => t.id === match.b)
  const tied = Number(a) === Number(b)
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4">
      <div className="w-full max-w-md border-2 border-ink bg-[#E5E2DC] p-5 shadow-[8px_8px_0_#181818]">
        <p className="font-mono text-[9px] uppercase tracking-widest text-ink/50">Primeira partida · Desempate de permanência</p>
        <h2 className="mb-2 font-display text-3xl uppercase">Disputa de pênaltis</h2>
        <p className="mb-5 font-serif text-sm italic text-ink/60">Cada equipe começa com três cobranças. Se empatar, informe o total final após as cobranças alternadas.</p>
        <div className="grid grid-cols-2 gap-3">
          {[{team: teamA, value:a, set:setA},{team:teamB,value:b,set:setB}].map(({team,value,set}) => (
            <label key={team.id} className="border-2 border-ink bg-white/50 p-3 text-center">
              <span className={`mx-auto mb-2 flex h-8 w-8 items-center justify-center text-white ${team.color} font-display`}>{team.id}</span>
              <span className="block min-h-8 font-display text-xs uppercase">{team.name}</span>
              <span className="my-2 block font-mono text-[9px] uppercase text-ink/50">Total convertido</span>
              <input type="number" min="0" value={value} onChange={e => set(e.target.value)} className="w-full border-2 border-ink bg-white p-2 text-center font-display text-3xl" />
            </label>
          ))}
        </div>
        {tied && <p className="mt-3 border border-carmim/40 bg-carmim/10 p-2 font-mono text-[10px] text-carmim">Placar empatado. Informe o resultado final após as cobranças alternadas (o total pode ser maior que 3).</p>}
        <div className="mt-5 grid grid-cols-2 gap-2">
          <button onClick={onClose} className="border-2 border-ink p-3 font-mono text-[10px] font-bold uppercase">Voltar</button>
          <button disabled={tied || a === '' || b === '' || Number(a) > 3 || Number(b) > 3} onClick={() => onConfirm(Number(a), Number(b))} className="border-2 border-ink bg-pine p-3 font-mono text-[10px] font-bold uppercase text-white disabled:cursor-not-allowed disabled:opacity-40">Confirmar vencedor</button>
        </div>
      </div>
    </div>
  )
}

export default function MatchScreen({ teams: suppliedTeams = INITIAL_TEAMS, initialState, onStateChange, onBack, onMatchCompleted }) {
  const [teams] = useState(suppliedTeams)
  const [queue, setQueue] = useState(() => initialState?.queue ?? suppliedTeams.slice(2).map(team => team.id))
  const [current, setCurrent] = useState(() => initialState?.current ?? ({ a: suppliedTeams[0]?.id, b: suppliedTeams[1]?.id, number: 1 }))
  const [holder, setHolder] = useState(initialState?.holder ?? null)
  const [goals, setGoals] = useState(initialState?.goals ?? [])
  const [history, setHistory] = useState(initialState?.history ?? [])
  const [stats, setStats] = useState(() => initialState?.stats ?? makeStats(suppliedTeams))
  const [rankBefore, setRankBefore] = useState(initialState?.rankBefore ?? null)
  const [modalTeam, setModalTeam] = useState(null)
  const [editingGoal, setEditingGoal] = useState(null)
  const [penaltyOpen, setPenaltyOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)

  useEffect(() => {
    onStateChange?.({ queue, current, holder, goals, history, stats, rankBefore })
  }, [queue, current, holder, goals, history, stats, rankBefore, onStateChange])

  const score = useMemo(() => ({
    A: goals.filter(g => g.team === current.a).length,
    B: goals.filter(g => g.team === current.b).length,
  }), [goals, current])

  const standings = useMemo(() => teams.map(team => ({...team, ...stats[team.id], gd: stats[team.id].gf - stats[team.id].ga}))
    .sort((x,y) => y.points-x.points || y.gd-x.gd || y.gf-x.gf || y.wins-x.wins || x.name.localeCompare(y.name)), [teams, stats])
      const currentFixture = fixtures.find(fixture => !fixture.completed) ?? null

  const currentScore = {
    A: currentFixture
      ? goals.filter(goal => goal.fixtureId === currentFixture.id && goal.team === currentFixture.a).length
      : 0,
    B: currentFixture
      ? goals.filter(goal => goal.fixtureId === currentFixture.id && goal.team === currentFixture.b).length
      : 0,
  }
    function finishLeagueMatch() {
    if (!currentFixture) return

    const scoreA = currentScore.A
    const scoreB = currentScore.B

    const match = {
      id: Date.now(),
      fixtureId: currentFixture.id,
      number: matches.length + 1,
      a: currentFixture.a,
      b: currentFixture.b,
      scoreA,
      scoreB,
      goals: goals.filter(goal => goal.fixtureId === currentFixture.id),
      draw: scoreA === scoreB,
      winner: scoreA === scoreB
        ? null
        : scoreA > scoreB ? currentFixture.a : currentFixture.b,
    }

    setMatches(old => [...old, match])

    setFixtures(old => old.map(fixture =>
      fixture.id === currentFixture.id
        ? { ...fixture, completed: true }
        : fixture
    ))

    setStats(old => {
      const next = { ...old }
      next[match.a] = { ...old[match.a] }
      next[match.b] = { ...old[match.b] }

      next[match.a].played++
      next[match.b].played++

      next[match.a].gf += scoreA
      next[match.a].ga += scoreB
      next[match.b].gf += scoreB
      next[match.b].ga += scoreA

      if (scoreA === scoreB) {
        next[match.a].draws++
        next[match.b].draws++
        next[match.a].points++
        next[match.b].points++
      } else {
        const winner = match.winner
        const loser = winner === match.a ? match.b : match.a
        next[winner].wins++
        next[winner].points += 3
        next[loser].losses++
      }

      return next
    })

    setGoals(old => old.filter(goal => goal.fixtureId !== currentFixture.id))
  }

  function saveGoal(goal) {
    setGoals(old => goal.id ? old.map(g => g.id === goal.id ? goal : g) : [...old, {...goal, id: Date.now()}])
    setModalTeam(null); setEditingGoal(null)
  }
  function removeGoal(id) { setGoals(old => old.filter(g => g.id !== id)) }

  function currentRankMap() {
    return Object.fromEntries(standings.map((t,i) => [t.id, i+1]))
  }

  function finishMatch(penaltyWinner = null) {
    const aGoals = score.A
    const bGoals = score.B
    const isDraw = aGoals === bGoals
    const firstDraw = isDraw && holder === null
    if (firstDraw && penaltyWinner === null) { setPenaltyOpen(true); return }
    const oldRanks = currentRankMap()
    const winner = isDraw ? (holder ?? penaltyWinner) : (aGoals > bGoals ? current.a : current.b)
    const loser = winner === current.a ? current.b : current.a
    const match = {
      id: Date.now(), number: current.number, a: current.a, b: current.b,
      scoreA: aGoals, scoreB: bGoals, goals: [...goals],
      winner, loser, draw: isDraw, penaltyWinner: firstDraw ? penaltyWinner : null,
    }
    setHistory(old => [...old, match])
    onMatchCompleted?.(match)
    setStats(old => {
      const next = {...old}
      for (const id of [current.a, current.b]) next[id] = {...old[id], played: old[id].played + 1}
      next[current.a].gf += aGoals; next[current.a].ga += bGoals
      next[current.b].gf += bGoals; next[current.b].ga += aGoals
      if (isDraw) {
        next[current.a].draws++; next[current.b].draws++
        next[current.a].points++; next[current.b].points++
      } else {
        next[winner].wins++; next[winner].points += 3; next[loser].losses++
      }
      return next
    })
    setRankBefore(oldRanks)
    // Winner stays. The losing team joins the end of the queue; the next waiting team challenges the winner.
    const nextQueue = [...queue, loser]
    const challenger = nextQueue.shift()
    setQueue(nextQueue)
    setHolder(winner)
    setCurrent({a: winner, b: challenger, number: current.number + 1})
    setGoals([])
    setPenaltyOpen(false)
    setNotice(`Partida ${String(current.number).padStart(2,'0')} concluída. ${teams.find(t=>t.id===winner).name} permanece; ${teams.find(t=>t.id===loser).name} foi para o fim da fila.`)
    window.setTimeout(() => setNotice(''), 6500)
  }

  function resetTournament() {
    setQueue(teams.slice(2).map(team => team.id)); setCurrent({a:teams[0]?.id,b:teams[1]?.id,number:1}); setHolder(null)
    setGoals([]); setHistory([]); setStats(makeStats(teams)); setRankBefore(null)
    setNotice('Simulação reiniciada.'); setConfirmReset(false)
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-4 py-7 sm:px-8 sm:py-10">
      <header className="mb-7">
        <div className="flex items-center justify-between border-y-2 border-ink py-2 font-mono text-[9px] uppercase tracking-[.2em] sm:text-[10px]">
          <span>Central da pelada · Campeonato</span><span>Rei da Quadra</span>
        </div>
        <div className="mt-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div><p className="mb-2 font-mono text-[9px] uppercase tracking-[.24em] text-ink/55">Fila rotativa · Simulação</p><h1 className="font-display text-4xl uppercase leading-[.92] sm:text-6xl">Central de<br className="sm:hidden"/> confrontos</h1><p className="mt-3 font-serif text-lg italic text-ink/65">Ganhou, continua. Perdeu, vai para o fim da fila.</p></div>
          <div className="flex flex-wrap gap-2">{onBack && <button onClick={onBack} className="flex w-fit items-center gap-2 border border-ink/40 px-3 py-2 font-mono text-[9px] font-bold uppercase tracking-widest hover:bg-ink/5"><ArrowLeft size={13}/> Clubes</button>}<button onClick={() => setConfirmReset(true)} className="flex w-fit items-center gap-2 border border-ink/40 px-3 py-2 font-mono text-[9px] font-bold uppercase tracking-widest hover:bg-ink/5"><RotateCcw size={13}/> Reiniciar simulação</button></div>
        </div>
      </header>

      {notice && <div className="mb-5 border-2 border-pine bg-pine/10 p-3 font-mono text-[10px] leading-relaxed text-pine"><Check className="mr-2 inline" size={14}/>{notice}</div>}

      <section className="mb-7 grid gap-4 lg:grid-cols-[1.7fr_1fr]">
        <div className="border-2 border-ink bg-white/60 shadow-[5px_5px_0_#181818]">
          <div className="flex items-center justify-between border-b-2 border-ink bg-[#D7D2C8] px-4 py-3"><div className="flex items-center gap-2"><ClipboardList size={16}/><span className="font-mono text-[10px] font-bold uppercase tracking-widest">Confronto atual</span></div><span className="font-mono text-[9px] uppercase tracking-widest text-ink/55">Jogo {String(current.number).padStart(2,'0')}</span></div>
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-3 py-6 sm:gap-6 sm:px-8 sm:py-8">
            {[{id:current.a,side:'Equipe que permanece'},{id:current.b,side:'Desafiante'}].map((slot,i) => {
              const team = teams.find(t=>t.id===slot.id)
              const value = i===0 ? score.A : score.B
              return <div key={slot.id} className="flex min-w-0 flex-col items-center text-center">
                <span className={`mb-2 flex h-9 w-9 items-center justify-center border-2 border-ink font-display text-lg text-white ${team.color}`}>{team.id}</span>
                <h2 className="max-w-full truncate font-display text-sm uppercase sm:text-xl">{team.name}</h2>
                <p className="mt-1 font-mono text-[8px] uppercase tracking-widest text-ink/45">{slot.side}</p>
                <p className="mt-3 font-display text-6xl leading-none tabular-nums sm:text-7xl">{value}</p>
                <button onClick={()=>{setModalTeam(team.id);setEditingGoal(null)}} className={`mt-4 flex items-center justify-center gap-2 border-2 border-ink px-3 py-3 font-mono text-[9px] font-bold uppercase tracking-wider text-white shadow-[3px_3px_0_#181818] sm:px-5 ${team.color}`}><Plus size={15}/>Adicionar gol</button>
              </div>
            })}
            <div className="flex flex-col items-center gap-1 px-1"><span className="font-display text-2xl text-ink/25">×</span><span className="font-mono text-[8px] uppercase tracking-widest text-ink/40">VS</span></div>
          </div>
          <div className="grid grid-cols-2 border-t border-ink/20 bg-white/40"><div className="px-3 py-2 text-center font-mono text-[9px] uppercase tracking-widest text-ink/55">{score.A} gols · {teams.find(t=>t.id===current.a).name}</div><div className="border-l border-ink/20 px-3 py-2 text-center font-mono text-[9px] uppercase tracking-widest text-ink/55">{score.B} gols · {teams.find(t=>t.id===current.b).name}</div></div>
        </div>
        <aside className="border-2 border-ink bg-[#D7D2C8] p-4">
          <div className="mb-3 flex items-center gap-2"><Users size={16}/><h2 className="font-display text-xl uppercase">Fila de espera</h2></div>
          <p className="mb-4 font-mono text-[9px] uppercase tracking-widest text-ink/50">{queue.length} equipes aguardando</p>
          {queue.length ? <ol className="space-y-2">{queue.map((id,i)=>{const t=teams.find(x=>x.id===id);return <li key={`${id}-${i}`} className="flex items-center gap-3 border border-ink/20 bg-white/55 p-3"><span className="font-mono text-xs text-ink/40">{String(i+1).padStart(2,'0')}</span><span className={`flex h-8 w-8 items-center justify-center font-display text-white ${t.color}`}>{id}</span><span className="font-display text-xs uppercase">{t.name}</span></li>})}</ol> : <p className="border border-ink/20 bg-white/50 p-3 font-serif italic">Nenhuma equipe aguardando.</p>}
          <div className="mt-5 border-t border-ink/20 pt-3"><p className="font-mono text-[9px] uppercase tracking-widest text-ink/50">Equipes participantes</p><p className="mt-1 font-display text-2xl">{teams.length}</p></div>
        </aside>
      </section>

      <section className="mb-7">
        <div className="mb-3 flex items-end justify-between"><div><p className="font-mono text-[9px] uppercase tracking-[.2em] text-ink/50">Súmula ao vivo</p><h2 className="font-display text-2xl uppercase sm:text-3xl">Gols registrados</h2></div><span className="font-mono text-[9px] uppercase tracking-widest text-ink/45">{goals.length} {goals.length===1?'gol':'gols'}</span></div>
        <div className="overflow-hidden border-2 border-ink bg-white/65 shadow-[4px_4px_0_#181818]">
          {goals.length===0 ? <div className="px-4 py-8 text-center"><Goal className="mx-auto mb-2 text-ink/30" size={24}/><p className="font-serif italic text-ink/55">Nenhum gol registrado até agora.</p></div> : goals.map((g,i)=>{const t=teams.find(x=>x.id===g.team);return <article key={g.id} className="flex items-center gap-3 border-b border-ink/15 px-3 py-3 last:border-0 sm:px-5"><span className={`flex h-9 w-9 shrink-0 items-center justify-center font-display text-sm text-white ${t.color}`}>{t.id}</span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="font-mono text-[9px] text-ink/40">{String(i+1).padStart(2,'0')}</span><p className="font-display text-xs uppercase">{g.scorer}</p></div><p className="font-mono text-[9px] text-ink/50">{t.name} · {g.assist?`Assistência: ${g.assist}`:'Sem assistência'}</p></div><div className="flex"><button onClick={()=>{setEditingGoal(g);setModalTeam(g.team)}} className="p-2 text-ink/45 hover:text-ink"><Pencil size={15}/></button><button onClick={()=>removeGoal(g.id)} className="p-2 text-ink/35 hover:text-carmim"><Trash2 size={15}/></button></div></article>})}
        </div>
      </section>

      <section className="mb-8 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
        <div className="border border-ink/25 bg-white/35 p-3"><p className="font-mono text-[9px] font-bold uppercase tracking-widest">Regra de encerramento</p><p className="mt-1 font-serif text-sm italic text-ink/60">Vitória: 3 pontos. Empate: 1 ponto para cada equipe. Derrota: 0 ponto. No primeiro empate, três pênaltis para cada lado definem quem permanece.</p></div>
        <button onClick={()=>finishMatch()} className="flex items-center justify-center gap-2 border-2 border-ink bg-ink px-5 py-4 font-mono text-[10px] font-bold uppercase tracking-widest text-white shadow-[4px_4px_0_#C81E1E]"><Check size={16}/>Partida concluída</button>
      </section>

      <section className="mb-8">
        <div className="mb-3 flex items-end justify-between"><div><p className="font-mono text-[9px] uppercase tracking-[.2em] text-ink/50">Linha do tempo</p><h2 className="font-display text-2xl uppercase sm:text-3xl">Histórico de partidas</h2></div><span className="font-mono text-[9px] uppercase tracking-widest text-ink/45">{history.length} concluídas</span></div>
        <div className="border-2 border-ink bg-white/60 shadow-[4px_4px_0_#181818]">
          {history.length===0 ? <p className="p-6 text-center font-serif italic text-ink/50">As partidas concluídas aparecerão aqui.</p> : [...history].reverse().map(m=>{const ta=teams.find(t=>t.id===m.a),tb=teams.find(t=>t.id===m.b);return <div key={m.id} className="grid grid-cols-[auto_1fr_auto] items-center gap-3 border-b border-ink/15 p-3 last:border-0"><span className="font-mono text-[9px] text-ink/40">J{String(m.number).padStart(2,'0')}</span><div className="min-w-0"><p className="font-display text-xs uppercase">{ta.name} <span className="text-ink/35">×</span> {tb.name}</p><p className="font-mono text-[9px] text-ink/45">{m.draw?'Empate · 1 ponto para cada':`${teams.find(t=>t.id===m.winner).name} venceu`}{m.penaltyWinner?` · Pênaltis: ${teams.find(t=>t.id===m.penaltyWinner).name} permanece`:''}</p></div><span className="font-display text-xl tabular-nums">{m.scoreA}–{m.scoreB}</span></div>})}
        </div>
      </section>

      <section className="mb-8">
        <div className="mb-3 flex items-end justify-between"><div><p className="font-mono text-[9px] uppercase tracking-[.2em] text-ink/50">Desempenho acumulado</p><h2 className="font-display text-2xl uppercase sm:text-3xl">Classificação</h2></div><span className="font-mono text-[9px] uppercase tracking-widest text-ink/45">Atualizada a cada partida</span></div>
        <div className="overflow-x-auto border-2 border-ink bg-white/65 shadow-[4px_4px_0_#181818]">
          <table className="w-full min-w-[650px] border-collapse text-left">
            <thead className="bg-[#D7D2C8] font-mono text-[9px] uppercase tracking-widest"><tr>{['#','Equipe','PJ','V','E','D','GP','GC','SG','PTS','Mov.'].map(h=><th key={h} className="border-b-2 border-ink px-3 py-3 text-center first:text-left">{h}</th>)}</tr></thead>
            <tbody>{standings.map((t,i)=>{const old=rankBefore?.[t.id];const delta=old==null?0:old-(i+1);return <tr key={t.id} className="border-b border-ink/15 last:border-0"><td className="px-3 py-3 font-display text-lg">{String(i+1).padStart(2,'0')}</td><td className="px-3 py-3"><div className="flex items-center gap-2"><span className={`flex h-7 w-7 items-center justify-center font-display text-xs text-white ${t.color}`}>{t.id}</span><span className="whitespace-nowrap font-display text-xs uppercase">{t.name}</span></div></td>{[t.played,t.wins,t.draws,t.losses,t.gf,t.ga,t.gd,t.points].map((v,j)=><td key={j} className="px-3 py-3 text-center font-mono text-xs tabular-nums">{v}</td>)}<td className="px-3 py-3 text-center">{delta>0?<span className="inline-flex items-center gap-1 font-mono text-[9px] text-pine"><ArrowUp size={13}/>{delta}</span>:delta<0?<span className="inline-flex items-center gap-1 font-mono text-[9px] text-carmim"><ArrowDown size={13}/>{Math.abs(delta)}</span>:<span className="font-mono text-[9px] text-ink/35">—</span>}</td></tr>})}</tbody>
          </table>
        </div>
        <p className="mt-2 font-mono text-[9px] leading-relaxed text-ink/45">Critérios: pontos, saldo de gols, gols pró e vitórias. Movimentação compara a posição anterior com a classificação atual.</p>
      </section>

      <footer className="flex flex-col justify-between gap-2 border-t border-ink/30 pt-3 font-mono text-[9px] uppercase tracking-[.15em] text-ink/45 sm:flex-row"><span>Central da pelada · Rei da Quadra</span><span>Simulação local · Dados de demonstração</span></footer>

      {modalTeam && <GoalModal team={modalTeam} teams={teams} editingGoal={editingGoal} onClose={()=>{setModalTeam(null);setEditingGoal(null)}} onSave={saveGoal}/>}
      {penaltyOpen && <PenaltyModal teams={teams} match={current} onClose={()=>setPenaltyOpen(false)} onConfirm={(a,b)=>finishMatch(a>b?current.a:current.b)}/>}
      {confirmReset && <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4"><div className="w-full max-w-sm border-2 border-ink bg-[#E5E2DC] p-5 shadow-[8px_8px_0_#181818]"><h2 className="font-display text-2xl uppercase">Reiniciar torneio?</h2><p className="my-3 font-serif text-sm italic text-ink/60">O histórico, a classificação e o placar serão zerados.</p><div className="grid grid-cols-2 gap-2"><button onClick={()=>setConfirmReset(false)} className="border-2 border-ink p-3 font-mono text-[10px] font-bold uppercase">Cancelar</button><button onClick={resetTournament} className="border-2 border-ink bg-carmim p-3 font-mono text-[10px] font-bold uppercase text-white">Reiniciar</button></div></div></div>}
    </main>
  )
}
