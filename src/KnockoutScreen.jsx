import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft, Check, ChevronDown, ClipboardList, Goal,
  Pencil, Plus, RotateCcw, Trophy, Trash2, X
} from 'lucide-react'

const makeStats = teams => Object.fromEntries(
  teams.map(team => [team.id, {
    played: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    gf: 0,
    ga: 0,
    points: 0,
  }])
)
function createRoundRobin(teams) {
  const fixtures = []

  for (let i = 0; i < teams.length; i++) {
    for (let j = i + 1; j < teams.length; j++) {
      fixtures.push({
        id: `${teams[i].id}-${teams[j].id}`,
        a: teams[i].id,
        b: teams[j].id,
        completed: false,
      })
    }
  }

  return fixtures
}

function GoalModal({ team, teams, onClose, onSave, editingGoal }) {
  const roster = teams.find(t => t.id === team)?.players ?? []
  const [scorer, setScorer] = useState(editingGoal?.scorer ?? '')
  const [assist, setAssist] = useState(editingGoal?.assist || 'none')

  function submit(event) {
    event.preventDefault()
    if (!scorer) return

    onSave({
      id: editingGoal?.id,
      team,
      scorer,
      assist: assist === 'none' ? '' : assist,
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4"
      onMouseDown={e => e.target === e.currentTarget && onClose()}
    >
      <form
        onSubmit={submit}
        className="w-full max-w-md border-2 border-ink bg-[#E5E2DC] p-5 shadow-[8px_8px_0_#181818]"
      >
        <div className="mb-5 flex items-start justify-between border-b-2 border-ink pb-4">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-widest text-ink/50">
              Súmula · Registro individual
            </p>
            <h2 className="font-display text-3xl uppercase">
              {editingGoal ? 'Editar gol' : 'Adicionar gol'}
            </h2>
          </div>
          <button type="button" onClick={onClose} className="p-2 hover:bg-ink/10">
            <X size={18} />
          </button>
        </div>

        <p className="mb-4 border border-ink/20 bg-white/50 p-3 font-display text-sm uppercase">
          {teams.find(t => t.id === team)?.name}
        </p>

        <label className="mb-2 block font-mono text-[10px] font-bold uppercase tracking-widest">
          Autor do gol *
        </label>
        <div className="relative mb-5">
          <select
            required
            value={scorer}
            onChange={e => setScorer(e.target.value)}
            className="w-full appearance-none border-2 border-ink bg-white/80 p-3 pr-9 font-mono text-xs"
          >
            <option value="">Selecionar jogador</option>
            {roster.map(p => <option key={p}>{p}</option>)}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" size={16} />
        </div>

        <label className="mb-2 block font-mono text-[10px] font-bold uppercase tracking-widest">
          Assistência (opcional)
        </label>
        <div className="relative mb-6">
          <select
            value={assist}
            onChange={e => setAssist(e.target.value)}
            className="w-full appearance-none border-2 border-ink bg-white/80 p-3 pr-9 font-mono text-xs"
          >
            <option value="none">Sem assistência</option>
            {roster.filter(p => p !== scorer).map(p => <option key={p}>{p}</option>)}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" size={16} />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onClose}
            className="border-2 border-ink p-3 font-mono text-[10px] font-bold uppercase"
          >
            Cancelar
          </button>
          <button className="border-2 border-ink bg-pine p-3 font-mono text-[10px] font-bold uppercase text-white">
            <Check size={14} className="mr-2 inline" />
            Salvar gol
          </button>
        </div>
      </form>
    </div>
  )
}

export default function KnockoutScreen({
  teams,
  initialState,
  onStateChange,
  onBack,
  onMatchCompleted,
}) {
  const [stage, setStage] = useState(initialState?.stage ?? 'league')
  const [matches, setMatches] = useState(initialState?.matches ?? [])
  const [fixtures, setFixtures] = useState(
  () => initialState?.fixtures ?? createRoundRobin(teams)
)
  const [stats, setStats] = useState(() => initialState?.stats ?? makeStats(teams))
  const [goals, setGoals] = useState(initialState?.goals ?? [])
  const [modalTeam, setModalTeam] = useState(null)
  const [editingGoal, setEditingGoal] = useState(null)

  const standings = useMemo(() => teams
    .map(team => ({
      ...team,
      ...stats[team.id],
      gd: stats[team.id].gf - stats[team.id].ga,
    }))
    .sort((a, b) =>
      b.points - a.points ||
      b.gd - a.gd ||
      b.gf - a.gf ||
      b.wins - a.wins ||
      a.name.localeCompare(b.name)
    ), [teams, stats])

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

    onMatchCompleted?.(match)
    setGoals(old => old.filter(goal => goal.fixtureId !== currentFixture.id))
  }

useEffect(() => {
  onStateChange?.({ stage, fixtures, matches, stats, goals })
}, [stage, fixtures, matches, stats, goals, onStateChange])

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-4 py-7 sm:px-8 sm:py-10">
      <header className="mb-7">
        <div className="flex items-center justify-between border-y-2 border-ink py-2 font-mono text-[9px] uppercase tracking-[.2em] sm:text-[10px]">
          <span>Central da pelada · Campeonato</span>
          <span>Mata-mata</span>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 font-mono text-[9px] uppercase tracking-[.24em] text-ink/55">
              Fase classificatória
            </p>
            <h1 className="font-display text-4xl uppercase leading-[.92] sm:text-6xl">
              Campeonato<br />Mata-mata
            </h1>
            <p className="mt-3 font-serif text-lg italic text-ink/65">
              Pontos corridos e decisão eliminatória.
            </p>
          </div>

          {onBack && (
            <button
              onClick={onBack}
              className="flex w-fit items-center gap-2 border border-ink/40 px-3 py-2 font-mono text-[9px] font-bold uppercase tracking-widest hover:bg-ink/5"
            >
              <ArrowLeft size={13} /> Clubes
            </button>
          )}
        </div>
      </header>

            <section className="mb-7 border-2 border-ink bg-white/60 shadow-[5px_5px_0_#181818]">
        <div className="flex items-center justify-between border-b-2 border-ink bg-[#D7D2C8] px-4 py-3">
          <h2 className="font-mono text-[10px] font-bold uppercase tracking-widest">
            <ClipboardList size={15} className="mr-2 inline" />
            Confronto atual
          </h2>
          <span className="font-mono text-[9px] uppercase tracking-widest text-ink/55">
            Jogo {String(matches.length + 1).padStart(2, '0')}
          </span>
        </div>

        {currentFixture ? (
          <>
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-3 py-7 sm:gap-6 sm:px-8">
              {[currentFixture.a, currentFixture.b].map((teamId, index) => {
                const team = teams.find(t => t.id === teamId)
                if (!team) return null

                return (
                  <div key={teamId} className="flex min-w-0 flex-col items-center text-center">
                    <span className={`mb-2 flex h-9 w-9 items-center justify-center border-2 border-ink font-display text-lg text-white ${team.color}`}>
                      {team.id}
                    </span>
                    <h3 className="max-w-full font-display text-sm uppercase sm:text-xl">
                      {team.name}
                    </h3>
                    <p className="mt-1 font-mono text-[8px] uppercase tracking-widest text-ink/45">
                      {index === 0 ? 'Equipe A' : 'Equipe B'}
                    </p>
                    <p className="mt-3 font-display text-6xl leading-none tabular-nums">
                      {index === 0 ? currentScore.A : currentScore.B}
                    </p>
                    <button
                      onClick={() => {
                        setModalTeam(team.id)
                        setEditingGoal(null)
                      }}
                      className={`mt-4 flex items-center justify-center gap-2 border-2 border-ink px-3 py-3 font-mono text-[9px] font-bold uppercase tracking-wider text-white shadow-[3px_3px_0_#181818] sm:px-5 ${team.color}`}
                    >
                      <Plus size={15} />
                      Adicionar gol
                    </button>
                  </div>
                )
              })}

              <div className="flex flex-col items-center gap-1 px-1">
                <span className="font-display text-2xl text-ink/25">×</span>
                <span className="font-mono text-[8px] uppercase tracking-widest text-ink/40">VS</span>
              </div>
            </div>
            <div className="border-t border-ink/20 p-4">
              <h3 className="mb-3 font-mono text-[9px] font-bold uppercase tracking-widest text-ink/50">
                Gols da partida
              </h3>

              {goals.filter(goal => goal.fixtureId === currentFixture.id).length === 0 ? (
                <p className="font-serif text-sm italic text-ink/45">
                  Nenhum gol registrado.
                </p>
              ) : (
                goals
                  .filter(goal => goal.fixtureId === currentFixture.id)
                  .map(goal => {
                    const team = teams.find(t => t.id === goal.team)

                    return (
                      <div
                        key={goal.id}
                        className="mb-2 flex items-center justify-between gap-3 border-b border-ink/10 pb-2 last:border-0"
                      >
                        <div className="min-w-0">
                          <p className="font-display text-sm uppercase">
                            {goal.scorer}
                          </p>
                          <p className="font-mono text-[9px] uppercase text-ink/45">
                            {team?.name}
                            {goal.assist ? ` · Assistência: ${goal.assist}` : ''}
                          </p>
                        </div>

                        <div className="flex shrink-0 gap-1">
                          <button
                            onClick={() => {
                              setModalTeam(goal.team)
                              setEditingGoal(goal)
                            }}
                            className="p-2 hover:bg-ink/10"
                            title="Editar gol"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            onClick={() => setGoals(old => old.filter(g => g.id !== goal.id))}
                            className="p-2 text-red-700 hover:bg-red-50"
                            title="Excluir gol"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    )
                  })
              )}
            </div>
            <div className="border-t border-ink/20 p-4">
              <button
                onClick={finishLeagueMatch}
                className="flex w-full items-center justify-center gap-2 border-2 border-ink bg-ink px-5 py-4 font-mono text-[10px] font-bold uppercase tracking-widest text-white shadow-[4px_4px_0_#C81E1E]"
              >
                <Check size={16} />
                Partida concluída
              </button>
            </div>
          </>
        ) : (
          <div className="p-6 text-center">
            <Trophy size={28} className="mx-auto mb-2 text-pine" />
            <h3 className="font-display text-2xl uppercase">Pontos corridos concluídos</h3>
            <p className="mt-2 font-serif text-sm italic text-ink/60">
              Todas as partidas desta etapa foram realizadas.
            </p>
          </div>
        )}
      </section>

      <section className="mb-7 border-2 border-ink bg-white/60 shadow-[5px_5px_0_#181818]">
        <div className="border-b-2 border-ink bg-[#D7D2C8] px-4 py-3">
          <h2 className="font-mono text-[10px] font-bold uppercase tracking-widest">
            Etapa 01 · Pontos corridos
          </h2>
        </div>

        <div className="p-4">
          <p className="font-serif text-sm italic text-ink/65">
            Todas as equipes se enfrentam uma vez. A classificação define os
            participantes da fase eliminatória.
          </p>

          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            <div className="border border-ink/20 bg-white/50 p-3">
              <p className="font-mono text-[9px] uppercase text-ink/45">Equipes</p>
              <p className="font-display text-2xl">{teams.length}</p>
            </div>
            <div className="border border-ink/20 bg-white/50 p-3">
              <p className="font-mono text-[9px] uppercase text-ink/45">Partidas previstas</p>
              <p className="font-display text-2xl">{teams.length * (teams.length - 1) / 2}</p>
            </div>
            <div className="border border-ink/20 bg-white/50 p-3">
              <p className="font-mono text-[9px] uppercase text-ink/45">Concluídas</p>
              <p className="font-display text-2xl">{matches.length}</p>
            </div>
          </div>
        </div>
      </section>
<section className="mb-7">
  <div className="mb-3">
    <p className="font-mono text-[9px] uppercase tracking-[.2em] text-ink/50">
      Calendário do campeonato
    </p>
    <h2 className="font-display text-2xl uppercase sm:text-3xl">
      Lista de confrontos
    </h2>
  </div>

  <div className="border-2 border-ink bg-white/65 shadow-[4px_4px_0_#181818]">
    {fixtures.map((fixture, index) => {
      const teamA = teams.find(team => team.id === fixture.a)
      const teamB = teams.find(team => team.id === fixture.b)

      return (
        <div
          key={fixture.id}
          className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 border-b border-ink/15 p-3 last:border-0"
        >
          <span className="text-right font-display text-xs uppercase">
            {teamA?.name}
          </span>

          <span className="font-mono text-[10px] text-ink/40">
            J{String(index + 1).padStart(2, '0')} · ×
          </span>

          <span className="font-display text-xs uppercase">
            {teamB?.name}
          </span>
        </div>
      )
    })}
  </div>
</section>
      <section className="mb-7">
        <div className="mb-3 flex items-end justify-between">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[.2em] text-ink/50">
              Desempenho acumulado
            </p>
            <h2 className="font-display text-2xl uppercase sm:text-3xl">
              Classificação
            </h2>
          </div>
          <span className="font-mono text-[9px] uppercase tracking-widest text-ink/45">
            {matches.length} partidas
          </span>
        </div>

        <div className="overflow-x-auto border-2 border-ink bg-white/65 shadow-[4px_4px_0_#181818]">
          <table className="w-full min-w-[600px] border-collapse text-left">
            <thead className="bg-[#D7D2C8] font-mono text-[9px] uppercase tracking-widest">
              <tr>
                {['#', 'Equipe', 'PJ', 'V', 'E', 'D', 'GP', 'GC', 'SG', 'PTS'].map(h => (
                  <th key={h} className="border-b-2 border-ink px-3 py-3 text-center first:text-left">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {standings.map((team, i) => (
                <tr key={team.id} className="border-b border-ink/15 last:border-0">
                  <td className="px-3 py-3 font-display text-lg">
                    {String(i + 1).padStart(2, '0')}
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <span className={`flex h-7 w-7 items-center justify-center font-display text-xs text-white ${team.color}`}>
                        {team.id}
                      </span>
                      <span className="whitespace-nowrap font-display text-xs uppercase">
                        {team.name}
                      </span>
                    </div>
                  </td>
                  {[team.played, team.wins, team.draws, team.losses, team.gf, team.ga, team.gd, team.points].map((value, j) => (
                    <td key={j} className="px-3 py-3 text-center font-mono text-xs tabular-nums">
                      {value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-2 font-mono text-[9px] text-ink/45">
          Critérios: pontos, saldo de gols, gols pró e vitórias.
        </p>
      </section>

      <section className="mb-7 border-2 border-ink bg-white/60 p-5">
        <h2 className="font-display text-2xl uppercase">Próxima etapa</h2>
        <p className="mt-2 font-serif text-sm italic text-ink/60">
          O chaveamento eliminatório será definido após a conclusão de todos os jogos.
        </p>
      </section>

      {modalTeam && (
        <GoalModal
          team={modalTeam}
          teams={teams}
          editingGoal={editingGoal}
          onClose={() => {
            setModalTeam(null)
            setEditingGoal(null)
          }}
       onSave={goal => {
  setGoals(old => goal.id
    ? old.map(g => g.id === goal.id
        ? { ...g, ...goal, fixtureId: g.fixtureId ?? currentFixture?.id }
        : g)
    : [...old, { ...goal, id: Date.now(), fixtureId: currentFixture?.id }])
  setModalTeam(null)
  setEditingGoal(null)
}}
        />
      )}
    </main>
  )
}