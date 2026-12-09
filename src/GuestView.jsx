import { useCallback, useEffect, useMemo, useState } from 'react'
import { RefreshCw, Users, Shield, Trophy, LockKeyhole, LogOut, Goal } from 'lucide-react'
import { supabase } from './supabase'
import PlayerRegistration from './PlayerRegistration'

const card = 'border-2 border-ink bg-white/65 shadow-[4px_4px_0_#181818]'

export default function GuestView({ championship, signOut }) {
  const [tab, setTab] = useState('players')
  const [snapshot, setSnapshot] = useState(null)
  const [tournament, setTournament] = useState(null)
  const [busy, setBusy] = useState(true)
const [error, setError] = useState('')
const [guestPlayers, setGuestPlayers] = useState([])
const [registeredPlayer, setRegisteredPlayer] = useState(null)
const [guestMode, setGuestMode] = useState('choice')
const [checkingRegistration, setCheckingRegistration] = useState(true)

  const refresh = useCallback(async () => {
    setBusy(true); setError('')
    const { data, error: readError } = await supabase.from('tournament_state')
      .select('queue,current_match,holder_club_id,standings,rank_before,updated_at')
      .eq('championship_id', championship.id).maybeSingle()
    if (readError) { setError(readError.message); setBusy(false); return }
    setTournament(data || null)
    setSnapshot(data?.current_match?.app_snapshot || null)
    setBusy(false)
  }, [championship.id])

    

    const loadGuestPlayers = useCallback(async () => {
    setCheckingRegistration(true)

    const { data: userData, error: userError } = await supabase.auth.getUser()

    if (userError || !userData?.user) {
      setError('Não foi possível identificar seu acesso.')
      setCheckingRegistration(false)
      return
    }

    const { data, error: playersError } = await supabase
      .from('players')
      .select('id, participant_user_id, name, avatar, goals, assists, matches, club_id, is_goalkeeper')
      .eq('championship_id', championship.id)

    if (playersError) {
      setError(playersError.message)
      setCheckingRegistration(false)
      return
    }

    const list = data || []
    setGuestPlayers(list)

    const ownPlayer = list.find(
      player => player.participant_user_id === userData.user.id
    )

    setRegisteredPlayer(ownPlayer || null)
    setCheckingRegistration(false)
  }, [championship.id])

const handleGuestRegistration = useCallback(async (name, avatar, isGoalkeeper = false) => {
  const { data, error: registrationError } = await supabase.rpc(
    'register_guest_player',
    {
      p_championship_id: championship.id,
      p_name: name,
      p_avatar: avatar,
      p_is_goalkeeper: isGoalkeeper,
    }
  )
    if (registrationError) {
      throw registrationError
    }

    await loadGuestPlayers()
    await refresh()

    return data
  }, [championship.id, loadGuestPlayers, refresh])

    useEffect(() => {
    refresh()
    loadGuestPlayers()
  }, [refresh, loadGuestPlayers])
    useEffect(() => {
    const channel = supabase.channel(`guest-room-${championship.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tournament_state',
          filter: `championship_id=eq.${championship.id}`,
        },
        refresh
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'players',
          filter: `championship_id=eq.${championship.id}`,
        },
        loadGuestPlayers
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [championship.id, refresh, loadGuestPlayers])

    const snapshotPlayers = Array.isArray(snapshot?.players) ? snapshot.players : []

  const players = [
    ...snapshotPlayers,
    ...guestPlayers.filter(
      guest => !snapshotPlayers.some(player => player.id === guest.id)
    ),
  ]
  const teams = Array.isArray(snapshot?.teams) ? snapshot.teams : []
const matchStats = snapshot?.matchState?.stats

const standings = matchStats
  ? teams
      .map(team => ({
        ...team,
        ...(matchStats[team.id] || {}),
        gd: (matchStats[team.id]?.gf || 0) - (matchStats[team.id]?.ga || 0),
      }))
      .sort((a, b) =>
        (b.points || 0) - (a.points || 0) ||
        (b.gd || 0) - (a.gd || 0) ||
        (b.gf || 0) - (a.gf || 0) ||
        (b.wins || 0) - (a.wins || 0) ||
        a.name.localeCompare(b.name)
      )
  : Array.isArray(tournament?.standings)
    ? tournament.standings
    : []
  const teamByPlayer = useMemo(() => Object.fromEntries(teams.flatMap(team => (team.players || []).map(name => [name, team]))), [teams])

        if (checkingRegistration || busy) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#E5E2DC] p-6">
        <p className="font-mono text-xs uppercase">Verificando seu cadastro...</p>
      </div>
    )
  }
if (guestMode === 'choice') {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#E5E2DC] px-4 py-10">
      <section className="w-full max-w-md border-2 border-ink bg-white/80 p-6 shadow-[6px_6px_0_#181818] sm:p-8">
        <div className="mb-7 border-y-2 border-ink py-4">
          <p className="font-mono text-[9px] uppercase tracking-widest text-ink/50">
            Acesso de visitante
          </p>
          <h1 className="mt-2 font-display text-3xl uppercase">
            {championship.name}
          </h1>
          <p className="mt-2 font-serif text-lg italic text-ink/65">
            Como deseja acessar a pelada?
          </p>
        </div>

        <div className="space-y-4">
          <button
            onClick={() => setGuestMode('view')}
            className="flex w-full items-center justify-center gap-3 border-2 border-ink bg-pine px-5 py-5 font-mono text-xs font-bold uppercase text-white shadow-[4px_4px_0_#181818]"
          >
            <Trophy size={19} />
            Ver campeonato
          </button>

          <button
            onClick={() => setGuestMode('register')}
            className="flex w-full items-center justify-center gap-3 border-2 border-ink bg-white px-5 py-5 font-mono text-xs font-bold uppercase shadow-[4px_4px_0_#181818]"
          >
            <Users size={19} />
            Cadastrar jogador
          </button>
        </div>

        <button
          onClick={signOut}
          className="mt-7 flex w-full items-center justify-center gap-2 border border-ink px-4 py-3 font-mono text-[10px] font-bold uppercase"
        >
          <LogOut size={14} /> Sair da sala
        </button>
      </section>
    </main>
  )
}
  if (!registeredPlayer) {
    return (
      <div className="min-h-screen bg-[#E5E2DC] px-4 py-10">
        <div className="mx-auto max-w-xl">
          <div className="mb-8 border-y-2 border-ink py-5">
            <p className="font-mono text-[9px] uppercase tracking-widest text-ink/50">
              Acesso de visitante
            </p>
            <h1 className="mt-2 font-display text-3xl uppercase">
              Entre para a pelada
            </h1>
            <p className="mt-2 font-serif text-lg italic text-ink/65">
              Crie seu jogador para entrar no elenco oficial.
            </p>
          </div>

          {error && (
            <div className="mb-5 border-2 border-carmim bg-carmim/10 p-4 font-mono text-xs text-carmim">
              {error}
            </div>
          )}

          <PlayerRegistration
            players={[]}
            allowDuplicateNames={true}
            onAdd={handleGuestRegistration}
            onDone={loadGuestPlayers}
          />

          <button
            onClick={signOut}
            className="mt-6 flex w-full items-center justify-center gap-2 border border-ink px-4 py-3 font-mono text-[10px] font-bold uppercase"
          >
            <LogOut size={14} /> Sair da sala
          </button>
        </div>
      </div>
    )
  }

  return <div className="min-h-screen pb-24">
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b-2 border-ink bg-[#E5E2DC] px-4 py-3 shadow-sm sm:px-8">
      <div className="min-w-0"><p className="font-mono text-[9px] uppercase tracking-widest text-ink/50">Acesso de visitante · Somente leitura</p><h1 className="truncate font-display text-sm uppercase sm:text-lg">{championship.name}</h1></div>
      <div className="flex shrink-0 items-center gap-2"><button onClick={refresh} disabled={busy} title="Atualizar informações" className="border border-ink p-2 hover:bg-white disabled:opacity-50"><RefreshCw size={16} className={busy?'animate-spin':''}/></button><button onClick={signOut} className="flex items-center gap-1 border border-ink px-2 py-2 font-mono text-[9px] font-bold uppercase"><LogOut size={13}/> Sair</button></div>
    </header>

    <main className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-8 sm:py-10">
      <div className="mb-6 border-y-2 border-ink py-3"><div className="flex items-center gap-2 font-mono text-[9px] font-bold uppercase tracking-[.2em] text-pine"><LockKeyhole size={14}/> Sala conectada</div><h2 className="mt-2 font-display text-3xl uppercase sm:text-5xl">Acompanhe a pelada</h2><p className="mt-2 font-serif text-lg italic text-ink/65">Consulte elenco, clubes e informações do campeonato. Este acesso não permite alterações.</p></div>
      {error && <div role="alert" className="mb-5 border-2 border-carmim bg-carmim/10 p-4 font-mono text-xs text-carmim">Não foi possível atualizar os dados: {error}</div>}
      {busy && !snapshot ? <div className={`${card} p-6 font-mono text-xs uppercase`}>Carregando informações da sala...</div> : <>
        <section className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className={`${card} p-4`}><Users size={17}/><p className="mt-2 font-display text-3xl">{players.length}</p><p className="font-mono text-[9px] uppercase tracking-wider text-ink/55">Jogadores</p></div>
          <div className={`${card} p-4`}><Shield size={17}/><p className="mt-2 font-display text-3xl">{teams.length}</p><p className="font-mono text-[9px] uppercase tracking-wider text-ink/55">Clubes</p></div>
          <div className={`${card} p-4`}><Goal size={17}/><p className="mt-2 font-display text-3xl">{players.reduce((n,p)=>n+(Number(p.goals)||0),0)}</p><p className="font-mono text-[9px] uppercase tracking-wider text-ink/55">Gols</p></div>
          <div className={`${card} p-4`}><Trophy size={17}/><p className="mt-2 font-display text-3xl">{standings.length}</p><p className="font-mono text-[9px] uppercase tracking-wider text-ink/55">Na classificação</p></div>
        </section>
        <nav className="mb-5 grid grid-cols-3 border-2 border-ink bg-[#D7D2C8]">
          {[['players','Jogadores',Users],['clubs','Clubes',Shield],['competition','Campeonato',Trophy]].map(([id,label,Icon])=><button key={id} onClick={()=>setTab(id)} className={`flex items-center justify-center gap-2 px-2 py-3 font-mono text-[9px] font-bold uppercase sm:text-xs ${tab===id?'bg-ink text-white':'text-ink hover:bg-white/60'}`}><Icon size={15}/>{label}</button>)}
        </nav>
        {tab==='players' && <section className={card+' overflow-hidden'}><div className="border-b-2 border-ink bg-[#D7D2C8] px-4 py-3"><h3 className="font-display text-xl uppercase">Elenco de jogadores</h3><p className="font-mono text-[9px] uppercase text-ink/50">Consulta pública · {players.length} inscritos</p></div><div className="overflow-x-auto"><table className="w-full min-w-[620px] border-collapse text-left"><thead className="bg-[#E5E2DC] font-mono text-[9px] uppercase"><tr><th className="px-4 py-3">Jogador</th><th className="px-3 py-3">Clube</th><th className="px-3 py-3 text-center">Gols</th><th className="px-3 py-3 text-center">Assist.</th><th className="px-3 py-3 text-center">Jogos</th></tr></thead><tbody>{players.map((p,i)=>{const team=teamByPlayer[p.name];return <tr key={p.id||`${p.name}-${i}`} className="border-t border-ink/15"><td className="px-4 py-3"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center overflow-hidden border border-ink bg-[#F2E3B8]">{typeof p.avatar==='string'&&p.avatar.startsWith('data:image')?<img src={p.avatar} alt="" className="h-full w-full object-cover"/>:<span>{p.avatar||'⚽'}</span>}</span><span className="font-display text-xs uppercase">{p.name}</span></div></td><td className="px-3 py-3 font-mono text-[10px] uppercase">{team?.name||'—'}</td><td className="px-3 py-3 text-center font-mono">{p.goals||0}</td><td className="px-3 py-3 text-center font-mono">{p.assists||0}</td><td className="px-3 py-3 text-center font-mono">{p.matches||0}</td></tr>})}{!players.length&&<tr><td colSpan="5" className="p-8 text-center font-serif italic text-ink/50">O elenco ainda não foi publicado pelo organizador.</td></tr>}</tbody></table></div></section>}
        {tab==='clubs' && <section className="grid gap-4 sm:grid-cols-2">{teams.map((team,i)=><article key={team.id||i} className={card+' overflow-hidden'}><header className={`flex items-center gap-3 border-b-2 border-ink p-4 text-white ${team.color||'bg-ink'}`}><span className="flex h-10 w-10 items-center justify-center border-2 border-white/70 font-display text-xl">{team.crest||team.id||i+1}</span><div><p className="font-mono text-[9px] uppercase tracking-widest text-white/70">Clube {String(i+1).padStart(2,'0')}</p><h3 className="font-display text-lg uppercase">{team.name}</h3></div></header><div className="p-4"><p className="mb-3 font-mono text-[9px] uppercase tracking-widest text-ink/45">Escalação · {(team.players||[]).length} jogadores</p><ol className="space-y-2">{(team.players||[]).map((name,j)=><li key={`${name}-${j}`} className="flex items-center gap-3 border-b border-ink/10 pb-2 last:border-0"><span className="font-mono text-[9px] text-ink/40">{String(j+1).padStart(2,'0')}</span><span className="font-display text-xs uppercase">{name}</span></li>)}</ol></div></article>)}{!teams.length&&<div className={card+' p-8 font-serif italic text-ink/55'}>As equipes ainda não foram confirmadas.</div>}</section>}
        {tab==='competition' && <div className="space-y-5">
          <section className={card+' p-4'}><h3 className="mb-3 font-display text-xl uppercase">Classificação</h3>{standings.length?<div className="overflow-x-auto"><table className="w-full min-w-[520px] text-left"><thead className="font-mono text-[9px] uppercase"><tr>{['#','Equipe','PJ','V','E','D','SG','PTS'].map(x=><th key={x} className="border-b-2 border-ink px-2 py-2">{x}</th>)}</tr></thead><tbody>{standings.map((s,i)=><tr key={s.id||s.teamId||i} className="border-b border-ink/10"><td className="px-2 py-3 font-display">{i+1}</td><td className="px-2 py-3 font-display text-xs uppercase">{s.name||s.teamName||s.team||'Equipe'}</td>{[s.played??s.matches,s.wins,s.draws,s.losses,s.gd??s.goalDifference,s.points].map((v,j)=><td key={j} className="px-2 py-3 font-mono text-xs">{v??0}</td>)}</tr>)}</tbody></table></div>:<p className="font-serif italic text-ink/55">A classificação será exibida quando o organizador publicar os resultados.</p>}</section>
          <section className={card+' p-4'}><h3 className="mb-3 font-display text-xl uppercase">Fila de espera</h3>{Array.isArray(tournament?.queue)&&tournament.queue.length?<ol className="space-y-2">{tournament.queue.map((id,i)=>{const t=teams.find(x=>x.id===id);return <li key={`${id}-${i}`} className="border-b border-ink/10 py-2 font-display text-xs uppercase">{String(i+1).padStart(2,'0')} · {t?.name||id}</li>})}</ol>:<p className="font-serif italic text-ink/55">Nenhuma equipe aguardando ou fila ainda não publicada.</p>}</section>
          <p className="font-mono text-[9px] uppercase text-ink/40">Última atualização: {tournament?.updated_at?new Date(tournament.updated_at).toLocaleString('pt-BR'):'não informada'}</p>
        </div>}
      </>}
    </main>
    <nav aria-label="Navegação do visitante" className="fixed bottom-0 left-0 right-0 z-40 border-t-2 border-ink bg-[#E5E2DC] pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_14px_rgba(24,24,24,.18)]"><div className="mx-auto flex min-h-[66px] max-w-xl items-stretch px-2 py-2">{[['players','Jogadores',Users],['clubs','Clubes',Shield],['competition','Campeonato',Trophy]].map(([id,label,Icon])=><button key={id} onClick={()=>setTab(id)} className={`flex flex-1 flex-col items-center justify-center gap-1 font-mono text-[9px] font-bold uppercase ${tab===id?'bg-ink text-white':'text-ink/70'}`}><Icon size={17}/>{label}</button>)}</div></nav>
  </div>
}
