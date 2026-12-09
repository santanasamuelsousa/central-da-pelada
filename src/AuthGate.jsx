import { useEffect, useState } from 'react'
import { ArrowRight, LockKeyhole, Mail, ShieldCheck, Trophy, UserPlus, LogOut, LoaderCircle, Users } from 'lucide-react'
import { supabase } from './supabase'
import GuestView from './GuestView'

function LoadingScreen({ message = 'Carregando...' }) {
  return <main className="flex min-h-screen items-center justify-center px-4"><div className="paper-card flex items-center gap-3 p-6"><LoaderCircle className="animate-spin" size={20}/><span className="font-mono text-xs font-bold uppercase tracking-widest">{message}</span></div></main>
}

function AuthScreen() {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('')
    try {
      if (mode === 'register') {
        const { data, error: authError } = await supabase.auth.signUp({ email: email.trim(), password })
        if (authError) throw authError
        setMessage(!data.session ? 'Conta criada. Confira seu e-mail para confirmar o cadastro e depois entre.' : 'Conta criada com sucesso. Preparando seu painel...')
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
        if (authError) throw authError
      }
    } catch (err) { setError(err.message || 'Não foi possível concluir o acesso.') }
    finally { setBusy(false) }
  }

  return <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-8"><section className="w-full max-w-md border-2 border-ink bg-white/80 p-6 shadow-[6px_6px_0_#181818] sm:p-8">
    <div className="mb-7 border-y-2 border-ink py-3"><div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[.2em]"><Trophy size={16}/> Central da Pelada</div></div>
    <div className="mb-7"><div className="mb-3 inline-flex border-2 border-pine p-2 text-pine"><ShieldCheck size={22}/></div><p className="mb-2 font-mono text-[10px] uppercase tracking-[.22em] text-ink/55">Área do organizador</p><h1 className="font-display text-3xl uppercase leading-tight sm:text-4xl">{mode === 'register' ? 'Criar conta' : 'Acessar painel'}</h1><p className="mt-3 font-serif text-lg italic text-ink/65">{mode === 'register' ? 'Crie sua conta para organizar seu campeonato.' : 'Entre para administrar seu campeonato.'}</p></div>
    <form onSubmit={submit} className="space-y-4">
      <label className="block"><span className="mb-2 flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest"><Mail size={14}/> E-mail</span><input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full border-2 border-ink bg-white px-4 py-3 font-mono text-sm outline-none focus:shadow-[3px_3px_0_#181818]" placeholder="seu@email.com"/></label>
      <label className="block"><span className="mb-2 flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest"><LockKeyhole size={14}/> Senha</span><input type="password" required minLength={6} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} className="w-full border-2 border-ink bg-white px-4 py-3 font-mono text-sm outline-none focus:shadow-[3px_3px_0_#181818]" placeholder="Mínimo de 6 caracteres"/></label>
      {error && <p role="alert" className="border border-carmim/40 bg-carmim/10 p-3 font-mono text-[10px] font-bold text-carmim">{error}</p>}
      {message && <p role="status" className="border border-pine/40 bg-pine/10 p-3 font-mono text-[10px] font-bold text-pine">{message}</p>}
      <button disabled={busy} className="flex w-full items-center justify-center gap-2 border-2 border-ink bg-pine px-5 py-4 font-mono text-[10px] font-bold uppercase tracking-widest text-white shadow-[4px_4px_0_#181818] disabled:opacity-60">{busy ? <LoaderCircle className="animate-spin" size={16}/> : <ArrowRight size={16}/>} {mode === 'register' ? 'Criar minha conta' : 'Entrar'}</button>
    </form>
    <div className="mt-6 border-t border-ink/20 pt-5 text-center"><p className="font-serif text-sm italic text-ink/60">{mode === 'register' ? 'Já possui uma conta?' : 'Ainda não possui uma conta?'}</p><button onClick={() => { setMode(mode === 'register' ? 'login' : 'register'); setError(''); setMessage('') }} className="mt-2 inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest underline underline-offset-4">{mode === 'register' ? 'Fazer login' : 'Criar conta de administrador'} <UserPlus size={14}/></button></div>
  </section></main>
}

function CreateChampionship({ onCreated, onSignOut }) {
  const [name, setName] = useState(''); const [roomPassword, setRoomPassword] = useState(''); const [busy, setBusy] = useState(false); const [error, setError] = useState('')
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('')
    try {
      const { data, error: rpcError } = await supabase.rpc('create_my_championship', { p_name: name.trim(), p_password: roomPassword })
      if (rpcError) throw rpcError
      const created = Array.isArray(data) ? data[0] : data
      if (!created?.championship_id) throw new Error('O campeonato foi criado, mas não foi possível recuperar sua identificação.')
      const { data: championship, error: readError } = await supabase.from('championships').select('id, public_code, name, competition_format').eq('id', created.championship_id).single()
      if (readError) throw readError
      onCreated(championship)
    } catch (err) { setError(err.message || 'Não foi possível criar o campeonato.') }
    finally { setBusy(false) }
  }
  return <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-8"><section className="w-full max-w-lg border-2 border-ink bg-white/80 p-6 shadow-[6px_6px_0_#181818] sm:p-8"><div className="mb-7 flex items-center justify-between border-y-2 border-ink py-3"><span className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[.2em]"><Trophy size={16}/> Central da Pelada</span><button onClick={onSignOut} className="flex items-center gap-1 font-mono text-[9px] font-bold uppercase"><LogOut size={13}/> Sair</button></div><p className="mb-2 font-mono text-[10px] uppercase tracking-[.22em] text-ink/55">Primeira configuração</p><h1 className="font-display text-3xl uppercase sm:text-4xl">Crie seu campeonato</h1><p className="mt-3 font-serif text-lg italic text-ink/65">Sua conta poderá administrar um campeonato nesta primeira versão.</p><form onSubmit={submit} className="mt-7 space-y-4"><label className="block"><span className="mb-2 block font-mono text-[10px] font-bold uppercase tracking-widest">Nome do campeonato</span><input required minLength={2} maxLength={80} value={name} onChange={e => setName(e.target.value)} placeholder="Ex.: Pelada de Domingo" className="w-full border-2 border-ink bg-white px-4 py-3 font-mono text-sm outline-none focus:shadow-[3px_3px_0_#181818]"/></label><label className="block"><span className="mb-2 block font-mono text-[10px] font-bold uppercase tracking-widest">Senha para os participantes</span><input required minLength={6} type="password" value={roomPassword} onChange={e => setRoomPassword(e.target.value)} placeholder="Mínimo de 6 caracteres" className="w-full border-2 border-ink bg-white px-4 py-3 font-mono text-sm outline-none focus:shadow-[3px_3px_0_#181818]"/><span className="mt-2 block font-mono text-[9px] text-ink/50">Essa senha será compartilhada junto com o link da sala. Ela não é a senha da sua conta.</span></label>{error && <p role="alert" className="border border-carmim/40 bg-carmim/10 p-3 font-mono text-[10px] font-bold text-carmim">{error}</p>}<button disabled={busy} className="flex w-full items-center justify-center gap-2 border-2 border-ink bg-pine px-5 py-4 font-mono text-[10px] font-bold uppercase tracking-widest text-white shadow-[4px_4px_0_#181818] disabled:opacity-60">{busy ? <LoaderCircle className="animate-spin" size={16}/> : <Trophy size={16}/>} Criar campeonato</button></form></section></main>
}

function GuestJoinScreen({ publicCode, onJoined }) {
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function join(event) {
    event.preventDefault()
    setBusy(true); setError('')
    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession()
      if (sessionError) throw sessionError
      if (!sessionData.session) {
        const { error: authError } = await supabase.auth.signInAnonymously()
        if (authError) throw authError
      }
      const { data, error: joinError } = await supabase.rpc('join_championship', {
        p_public_code: publicCode,
        p_password: password,
      })
      if (joinError) throw joinError
      const room = Array.isArray(data) ? data[0] : data
      if (!room?.championship_id) throw new Error('Não foi possível localizar esta sala.')
      onJoined({ id: room.championship_id, name: room.championship_name, public_code: publicCode })
    } catch (err) {
      setError(err.message || 'Não foi possível entrar na sala.')
    } finally { setBusy(false) }
  }
  return <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-8">
    <section className="w-full max-w-md border-2 border-ink bg-white/80 p-6 shadow-[6px_6px_0_#181818] sm:p-8">
      <div className="mb-7 border-y-2 border-ink py-3"><div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[.2em]"><Trophy size={16}/> Central da Pelada</div></div>
      <p className="mb-2 font-mono text-[10px] uppercase tracking-[.22em] text-ink/55">Acesso de visitante</p>
      <h1 className="font-display text-3xl uppercase leading-tight sm:text-4xl">Entrar na sala</h1>
      <p className="mt-3 font-serif text-lg italic text-ink/65">Você não precisa criar cadastro. Informe a senha recebida para acompanhar o campeonato.</p>
      <form onSubmit={join} className="mt-7 space-y-4">
        <label className="block"><span className="mb-2 flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest"><LockKeyhole size={14}/> Senha da sala</span><input type="password" required minLength={1} autoComplete="off" value={password} onChange={e=>setPassword(e.target.value)} className="w-full border-2 border-ink bg-white px-4 py-3 font-mono text-sm outline-none focus:shadow-[3px_3px_0_#181818]" placeholder="Digite a senha compartilhada"/></label>
        {error && <p role="alert" className="border border-carmim/40 bg-carmim/10 p-3 font-mono text-[10px] font-bold text-carmim">{error}</p>}
        <button disabled={busy} className="flex w-full items-center justify-center gap-2 border-2 border-ink bg-pine px-5 py-4 font-mono text-[10px] font-bold uppercase tracking-widest text-white shadow-[4px_4px_0_#181818] disabled:opacity-60">{busy ? <LoaderCircle className="animate-spin" size={16}/> : <ArrowRight size={16}/>} Entrar e visualizar</button>
      </form>
      <p className="mt-6 border-t border-ink/20 pt-4 font-mono text-[9px] uppercase leading-relaxed tracking-wider text-ink/45">Acesso somente para visualização. Não é possível cadastrar jogadores, editar equipes ou alterar resultados.</p>
    </section>
  </main>
}

export default function AuthGate({ children }) {
  const [user, setUser] = useState(null)
  const [championship, setChampionship] = useState(null)
  const [loading, setLoading] = useState(true)
  const [championshipLoading, setChampionshipLoading] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [guestChampionship, setGuestChampionship] = useState(null)
  const roomCode = new URLSearchParams(window.location.search)
  .get('sala')?.trim().toLowerCase() || ''

useEffect(() => {
  setGuestChampionship(null)
}, [roomCode])
  useEffect(() => {
  setGuestChampionship(null)
}, [roomCode])

  useEffect(() => {
    let alive = true
    supabase.auth.getSession().then(({ data, error }) => { if (!alive) return; if (error) setLoadError(error.message); setUser(data.session?.user ?? null); setLoading(false) })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => { setUser(session?.user ?? null); if (!session) setChampionship(null) })
    return () => { alive = false; listener.subscription.unsubscribe() }
  }, [])

  useEffect(() => {
    let alive = true
    async function loadChampionship() {
      if (!user || user.is_anonymous) { setChampionship(null); setChampionshipLoading(false); return }
      setChampionshipLoading(true); setLoadError('')
      const { data, error } = await supabase.from('championships').select('id, public_code, name, competition_format').eq('owner_id', user.id).maybeSingle()
      if (!alive) return
      if (error) setLoadError(error.message)
      setChampionship(data || null); setChampionshipLoading(false)
    }
    loadChampionship()
    return () => { alive = false }
  }, [user])

  async function signOut() { await supabase.auth.signOut(); setUser(null); setChampionship(null) }
  if (loading || championshipLoading) return <LoadingScreen message="Verificando acesso..."/>
  if (roomCode) {
    if (guestChampionship) return <GuestView championship={guestChampionship} signOut={async () => { await supabase.auth.signOut(); setUser(null); setGuestChampionship(null); window.location.reload() }} />
    return <GuestJoinScreen publicCode={roomCode} onJoined={setGuestChampionship} />
  }
  if (!user) return <AuthScreen/>
  if (user.is_anonymous) return <main className="flex min-h-screen items-center justify-center p-6"><div className="paper-card max-w-md p-6"><h1 className="font-display text-2xl uppercase">Acesso de participante</h1><p className="mt-3 font-serif italic">Esta sessão é de participante. Para administrar um campeonato, entre com uma conta de administrador.</p><button onClick={signOut} className="mt-5 border-2 border-ink px-4 py-3 font-mono text-xs font-bold uppercase">Sair e entrar como administrador</button></div></main>
  if (loadError) return <main className="flex min-h-screen items-center justify-center p-6"><div className="paper-card max-w-lg p-6"><h1 className="font-display text-2xl uppercase">Não foi possível carregar seu campeonato</h1><p className="mt-3 font-mono text-xs text-carmim">{loadError}</p><button onClick={() => window.location.reload()} className="mt-5 border-2 border-ink px-4 py-3 font-mono text-xs font-bold uppercase">Tentar novamente</button></div></main>
  if (!championship) return <CreateChampionship onCreated={setChampionship} onSignOut={signOut}/>
  return children({ user, championship, signOut })
}
