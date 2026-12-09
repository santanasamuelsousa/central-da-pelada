import { useMemo, useState } from 'react'
import { ArrowLeft, Check, ChevronLeft, ChevronRight, UserPlus, Shirt, Smile } from 'lucide-react'

const PARTS = {
  head: [
    { label: 'Cabelo arrepiado', skin: '#C98255', hair: '#30221D', accessory: '' },
    { label: 'Careca brilhante', skin: '#E7B98F', hair: 'none', accessory: '' },
    { label: 'Topete', skin: '#D99B70', hair: '#241A18', accessory: '' },
    { label: 'Boné virado', skin: '#A96F4E', hair: '#30221D', accessory: 'cap' },
    { label: 'Boné de aba reta', skin: '#D99B70', hair: '#30221D', accessory: 'flatcap' },
    { label: 'Boina de malandro', skin: '#C98255', hair: '#30221D', accessory: 'beret' },
    { label: 'Capacete viking', skin: '#E7B98F', hair: '#30221D', accessory: 'viking' },
    { label: 'Chapéu de palha', skin: '#E8C29A', hair: '#51382A', accessory: 'straw' },
    { label: 'Faixa de craque', skin: '#8D573D', hair: '#211916', accessory: 'band' },
    { label: 'Cabelo colorido', skin: '#F0C6A3', hair: '#D52D71', accessory: '' },
    { label: 'Moicano', skin: '#D6A17D', hair: '#27201D', accessory: 'mohawk' },
    { label: 'Capacete', skin: '#B87955', hair: '#34251F', accessory: 'helmet' },
    { label: 'Tranças', skin: '#8E5B43', hair: '#201714', accessory: 'braids' },
    { label: 'Amarelo Simpsons', skin: '#FFD90F', hair: 'none', accessory: '' },
    { label: 'Chapéu de palhaço', skin: '#E7B98F', hair: 'none', accessory: 'clown' },
    { label: 'Cabelo do Naruto', skin: '#E7B98F', hair: 'none', accessory: 'naruto' },
    { label: 'Cabelo do Goku', skin: '#C98255', hair: 'none', accessory: 'goku' },
    { label: 'Chapéu do Chaves', skin: '#E8C29A', hair: '#51382A', accessory: 'chaves' },

  ],
  face: [
    { label: 'Sorriso maroto', eyes: 'normal', mouth: 'smile', beard: '' },
    { label: 'Olhos arregalados', eyes: 'wide', mouth: 'open', beard: '' },
    { label: 'Bigodão', eyes: 'normal', mouth: 'smirk', beard: 'mustache' },
    { label: 'Sono de segunda', eyes: 'sleepy', mouth: 'flat', beard: '' },
    { label: 'Careta', eyes: 'cross', mouth: 'tongue', beard: '' },
    { label: 'Barba de respeito', eyes: 'normal', mouth: 'smile', beard: 'beard' },
    { label: 'Dente separado', eyes: 'normal', mouth: 'buck', beard: '' },
    { label: 'Grito de gol', eyes: 'wide', mouth: 'shout', beard: '' },
    { label: 'Sobrancelha brava', eyes: 'angry', mouth: 'flat', beard: 'stubble' },
    { label: 'Óculos de juiz', eyes: 'glasses', mouth: 'smile', beard: '' },
    { label: 'Palhaço', eyes: 'normal', mouth: 'smile', beard: 'clown' },
    { label: 'Baby Yoda', eyes: 'wide', mouth: 'smile', beard: 'yoda' },
  ],
  body: [
    { label: 'Listrado clássico', shirt: '#C81E1E', trim: '#F4E9D7', stripe: 'vertical' },
    { label: 'Azul visitante', shirt: '#2457A6', trim: '#FFFFFF', stripe: 'none' },
    { label: 'Verde gramado', shirt: '#166534', trim: '#F2D16B', stripe: 'none' },
    { label: 'Amarelinha', shirt: '#E6C52D', trim: '#17633B', stripe: 'none' },
    { label: 'Roxo extravagante', shirt: '#713B91', trim: '#F4D9FF', stripe: 'none' },
    { label: 'Goleiro neon', shirt: '#A6C92A', trim: '#182018', stripe: 'none' },
    { label: 'Retrô vinho', shirt: '#7D263B', trim: '#F3D7C1', stripe: 'horizontal' },
    { label: 'Laranja artilheiro', shirt: '#E87924', trim: '#202020', stripe: 'none' },
    { label: 'Preto e branco', shirt: '#292929', trim: '#FFFFFF', stripe: 'vertical' },
    { label: 'Camisa de treino', shirt: '#E8E2D6', trim: '#333333', stripe: 'horizontal' },
    { label: 'Terno do presidente', shirt: '#252525', trim: '#F7F1E7', stripe: 'none', suit: true },
    { label: 'Túnica bíblica', shirt: '#D8C7A3', trim: '#8B6B45', stripe: 'none', biblical: true },
    { label: 'Armadura medieval', shirt: '#9CA3AF', trim: '#E5E7EB', stripe: 'none', armor: true },
    { label: 'Retrô anos 90', shirt: '#153E8A', trim: '#F4D12E', stripe: 'horizontal', retro: true },
  ],
}

const TABS = [
  { id: 'head', label: '1. Cabeça', icon: UserPlus, hint: 'Formato, cabelo e acessório' },
  { id: 'face', label: '2. Rosto', icon: Smile, hint: 'Expressão, olhos e barba' },
  { id: 'body', label: '3. Uniforme', icon: Shirt, hint: 'Camisa e estilo do jogador' },
]

function makeAvatarSvg(selection) {
  const h = PARTS.head[selection.head]
  const f = PARTS.face[selection.face]
  const b = PARTS.body[selection.body]
  const hair = h.hair === 'none' ? '' : `<path d="M66 82 Q57 35 119 31 Q179 33 173 83 L158 67 Q128 49 88 70Z" fill="${h.hair}"/>`
  const accessories = {
    chaves: '<path d="M67 68 Q62 45 82 31 Q99 20 120 20 Q141 20 158 31 Q178 45 173 68 Q148 57 120 57 Q92 57 67 68Z" fill="#287A3B" stroke="#241C18" stroke-width="5"/><path d="M76 45 Q120 25 164 45" fill="none" stroke="#F2D14B" stroke-width="8"/><path d="M68 64 Q120 48 172 64 L175 73 Q120 59 65 73Z" fill="#287A3B" stroke="#241C18" stroke-width="4"/><path d="M69 62 Q58 68 61 88 L69 101 Q79 91 80 73Z" fill="#287A3B" stroke="#241C18" stroke-width="4"/><path d="M171 62 Q182 68 179 88 L171 101 Q161 91 160 73Z" fill="#287A3B" stroke="#241C18" stroke-width="4"/>', straw: '<path d="M45 64 Q120 39 195 64 L187 78 Q119 65 53 79Z" fill="#D9AE45" stroke="#241C18" stroke-width="5"/><path d="M78 62 Q78 18 120 19 Q163 19 163 62Z" fill="#E8C86F" stroke="#241C18" stroke-width="5"/>',
    band: '<path d="M62 66 Q120 43 178 66 L176 82 Q120 63 64 83Z" fill="#C81E1E" stroke="#241C18" stroke-width="4"/>',
    mohawk: '<path d="M96 64 Q83 34 104 12 Q112 34 119 8 Q135 34 141 13 Q153 44 143 65Z" fill="#26201D" stroke="#241C18" stroke-width="3"/>',
    helmet: '<path d="M58 75 Q58 18 120 17 Q183 18 183 75 L169 82 L71 82Z" fill="#F2C62D" stroke="#241C18" stroke-width="6"/><path d="M65 68 L176 68" stroke="#C81E1E" stroke-width="9"/>',
    flatcap: '<path d="M58 72 Q68 29 119 30 Q163 30 177 65 Q144 56 113 67 Q83 77 58 72Z" fill="#2457A6" stroke="#241C18" stroke-width="5"/><path d="M119 62 Q170 55 190 77 Q158 86 124 75Z" fill="#C81E1E" stroke="#241C18" stroke-width="4"/>',
    beret: '<path d="M57 69 Q62 28 117 27 Q164 24 180 62 Q140 55 103 70Z" fill="#7D263B" stroke="#241C18" stroke-width="5"/><path d="M118 28 Q126 17 137 21" fill="none" stroke="#241C18" stroke-width="5" stroke-linecap="round"/>',
    viking: '<path d="M58 77 Q58 22 120 20 Q182 22 182 77 L169 83 L71 83Z" fill="#AEB7B5" stroke="#241C18" stroke-width="6"/><path d="M72 52 Q38 20 31 3 Q68 8 83 43 M168 52 Q202 20 209 3 Q172 8 157 43" fill="#F4E9D7" stroke="#241C18" stroke-width="6" stroke-linejoin="round"/><path d="M66 69 L174 69" stroke="#C81E1E" stroke-width="8"/>',
    braids: '<path d="M66 66 Q48 105 65 127 M78 61 Q62 107 80 133 M163 65 Q185 104 169 129 M151 61 Q169 107 153 134" fill="none" stroke="#201714" stroke-width="11" stroke-linecap="round"/>',
    clown: '<path d="M85 58 L120 5 L155 58Z" fill="#C81E1E" stroke="#241C18" stroke-width="5"/><circle cx="120" cy="12" r="9" fill="#F4D12E"/><circle cx="99" cy="39" r="7" fill="#FFFFFF"/><circle cx="141" cy="39" r="7" fill="#2457A6"/>',
naruto: '<path d="M66 76 L48 42 L80 55 L75 18 L105 48 L120 8 L132 48 L164 18 L158 57 L192 39 L170 80Z" fill="#F2C62D" stroke="#241C18" stroke-width="5"/>',
goku: '<path d="M65 77 L42 38 L83 54 L72 8 L110 43 L120 0 L136 43 L174 8 L159 55 L199 37 L174 83Z" fill="#211B18" stroke="#241C18" stroke-width="5"/>',
  }[h.accessory] || ''
  const eyes = {
    normal: '<ellipse cx="94" cy="91" rx="7" ry="10" fill="#211B18"/><ellipse cx="145" cy="91" rx="7" ry="10" fill="#211B18"/>',
    wide: '<ellipse cx="94" cy="91" rx="12" ry="15" fill="white" stroke="#211B18" stroke-width="3"/><ellipse cx="145" cy="91" rx="12" ry="15" fill="white" stroke="#211B18" stroke-width="3"/><circle cx="96" cy="94" r="5"/><circle cx="143" cy="94" r="5"/>',
    sleepy: '<path d="M82 92 Q94 82 106 92 M133 92 Q145 82 157 92" fill="none" stroke="#211B18" stroke-width="6" stroke-linecap="round"/>',
    cross: '<path d="M86 84 L102 100 M102 84 L86 100 M137 84 L153 100 M153 84 L137 100" stroke="#211B18" stroke-width="6" stroke-linecap="round"/>',
    angry: '<path d="M82 82 L105 91 M135 91 L158 82" stroke="#211B18" stroke-width="7" stroke-linecap="round"/><circle cx="95" cy="99" r="5"/><circle cx="145" cy="99" r="5"/>',
    glasses: '<circle cx="94" cy="92" r="16" fill="none" stroke="#211B18" stroke-width="5"/><circle cx="145" cy="92" r="16" fill="none" stroke="#211B18" stroke-width="5"/><path d="M110 91 L129 91" stroke="#211B18" stroke-width="5"/>',
  }[f.eyes]
  const mouth = {
    smile: '<path d="M94 128 Q120 151 147 127" fill="none" stroke="#6F2721" stroke-width="6" stroke-linecap="round"/>',
    open: '<ellipse cx="120" cy="132" rx="13" ry="18" fill="#69251F"/><path d="M109 128 Q120 120 131 128" fill="none" stroke="white" stroke-width="4"/>',
    smirk: '<path d="M99 130 Q126 139 148 119" fill="none" stroke="#6F2721" stroke-width="6" stroke-linecap="round"/>',
    flat: '<path d="M101 132 L141 132" stroke="#6F2721" stroke-width="6" stroke-linecap="round"/>',
    tongue: '<path d="M99 124 Q120 147 143 124 Q142 151 120 151 Q100 147 99 124Z" fill="#69251F"/><path d="M119 143 Q125 157 136 145" fill="#E65D76" stroke="#9F354A" stroke-width="2"/>',
    buck: '<path d="M100 126 Q120 142 143 126 L141 144 L103 144Z" fill="white" stroke="#6F2721" stroke-width="4"/><path d="M121 128 L121 143" stroke="#6F2721" stroke-width="3"/>',
    shout: '<ellipse cx="120" cy="133" rx="20" ry="23" fill="#64221E"/><ellipse cx="120" cy="145" rx="10" ry="5" fill="#E65D76"/>',
  }[f.mouth]
 const beard =
  f.beard === 'mustache'
    ? '<path d="M91 117 Q105 108 119 119 Q133 108 149 117 Q145 132 121 126 Q96 134 91 117Z" fill="#30221D"/>'
    : f.beard === 'beard'
      ? '<path d="M77 119 Q84 168 120 172 Q158 165 164 119 Q148 139 120 137 Q91 139 77 119Z" fill="#30221D"/>'
      : f.beard === 'stubble'
        ? '<path d="M82 125 Q92 163 120 164 Q150 162 159 125" fill="none" stroke="#49332B" stroke-width="7" stroke-dasharray="2 7"/>'
        : f.beard === 'clown'
          ? '<circle cx="120" cy="111" r="13" fill="#E32636" stroke="#8B0000" stroke-width="3"/><path d="M75 91 Q55 70 75 65 Q91 61 91 82 M165 91 Q185 70 165 65 Q149 61 149 82" fill="none" stroke="#FFFFFF" stroke-width="9"/><path d="M91 132 Q120 170 149 132" fill="none" stroke="#C81E1E" stroke-width="10" stroke-linecap="round"/>'
          : f.beard === 'yoda'
            ? '<path d="M62 91 Q12 47 8 96 Q23 125 65 119Z M178 91 Q228 47 232 96 Q217 125 175 119Z" fill="#83A95B" stroke="#405D32" stroke-width="5"/>'
            : ''
  const suitDetails = b.suit
  ? '<path d="M108 184 L120 199 L132 184 L132 272 L108 272Z" fill="#F7F1E7"/><path d="M91 178 L120 207 L105 225 L82 185Z" fill="#F7F1E7" stroke="#241C18" stroke-width="4"/><path d="M150 178 L120 207 L135 225 L159 185Z" fill="#F7F1E7" stroke="#241C18" stroke-width="4"/><path d="M120 205 L111 219 L120 267 L129 219Z" fill="#C81E1E" stroke="#241C18" stroke-width="3"/><circle cx="120" cy="238" r="3" fill="#D9AE45"/>'
  : b.biblical
    ? '<path d="M91 178 L120 207 L150 178 L181 280 L59 280Z" fill="#D8C7A3" stroke="#8B6B45" stroke-width="5"/><path d="M120 207 L120 280 M92 222 L148 222" stroke="#8B6B45" stroke-width="4"/><path d="M103 183 L120 207 L137 183" fill="none" stroke="#8B6B45" stroke-width="5"/>'
    : b.armor
      ? '<path d="M91 178 L120 207 L150 178 L181 280 L59 280Z" fill="#9CA3AF" stroke="#374151" stroke-width="6"/><path d="M120 207 L120 280 M75 222 L165 222 M91 178 L75 222 M150 178 L165 222" stroke="#E5E7EB" stroke-width="7"/><path d="M120 210 L108 229 L120 249 L132 229Z" fill="#C81E1E" stroke="#374151" stroke-width="3"/>'
      : b.retro
        ? '<path d="M91 178 L120 207 L150 178 L181 280 L59 280Z" fill="#153E8A" stroke="#241C18" stroke-width="4"/><path d="M91 178 L120 207 L150 178" fill="none" stroke="#F4D12E" stroke-width="9"/><path d="M65 224 Q120 239 175 224 L175 242 Q120 257 65 242Z" fill="#F4D12E"/><path d="M105 188 L120 207 L135 188" fill="none" stroke="white" stroke-width="5"/>'
        : ''
  const shirtStripe = b.stripe === 'vertical' ? `<path d="M93 178 L109 178 L117 272 L99 272Z M132 178 L148 178 L141 272 L124 272Z" fill="${b.trim}" opacity=".9"/>` : b.stripe === 'horizontal' ? `<path d="M48 218 Q120 230 192 218 L192 236 Q120 248 48 236Z" fill="${b.trim}"/>` : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 280"><rect width="240" height="280" rx="18" fill="#F2E3B8"/><circle cx="120" cy="112" r="91" fill="#E5D2A8"/><path d="M39 280 Q42 185 91 177 L120 190 L150 177 Q199 185 202 280Z" fill="${b.shirt}" stroke="#241C18" stroke-width="7"/><path d="M91 178 L120 207 L150 178" fill="none" stroke="${b.trim}" stroke-width="10"/>${shirtStripe}${suitDetails}<path d="M90 173 L90 190 M150 173 L150 190" stroke="${b.trim}" stroke-width="8"/><path d="M103 159 L103 190 L120 207 L137 190 L137 159Z" fill="${h.skin}"/><ellipse cx="120" cy="101" rx="65" ry="76" fill="${h.skin}" stroke="#241C18" stroke-width="5"/><ellipse cx="54" cy="108" rx="12" ry="19" fill="${h.skin}" stroke="#241C18" stroke-width="4"/><ellipse cx="186" cy="108" rx="12" ry="19" fill="${h.skin}" stroke="#241C18" stroke-width="4"/>${hair}${accessories}<path d="M78 77 Q94 66 108 76 M132 76 Q148 66 163 77" fill="none" stroke="#30221D" stroke-width="6" stroke-linecap="round"/>${eyes}<path d="M116 99 Q107 116 119 118" fill="none" stroke="#A65E46" stroke-width="4" stroke-linecap="round"/>${beard}${mouth}<path d="M47 222 Q23 226 19 260 M193 222 Q217 226 221 260" fill="none" stroke="#241C18" stroke-width="15" stroke-linecap="round"/><path d="M23 261 L43 261 M197 261 L217 261" stroke="${b.trim}" stroke-width="8" stroke-linecap="round"/></svg>`
}

function avatarDataUri(selection) {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(makeAvatarSvg(selection))}`
}

export default function PlayerRegistration({
  players = [],
  onAdd,
  onDone,
  onBack,
  allowDuplicateNames = false,
}) {
  const [name, setName] = useState('')
  const [isGoalkeeper, setIsGoalkeeper] = useState(false)
  const [activePart, setActivePart] = useState('head')
  const [selection, setSelection] = useState({ head: 0, face: 0, body: 0 })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const selectedPart = PARTS[activePart]
  const selectedIndex = selection[activePart]
  const selectedOption = selectedPart[selectedIndex]
  const preview = useMemo(() => avatarDataUri(selection), [selection])

  function changeOption(direction) {
    setSelection(current => ({ ...current, [activePart]: (current[activePart] + direction + selectedPart.length) % selectedPart.length }))
  }

  async function submit(event) {
  event.preventDefault()

  const cleanName = name.trim().replace(/\s+/g, ' ')

  if (!cleanName) {
    setError('Digite seu nome para continuar.')
    return
  }


  if (
    !allowDuplicateNames &&
    players.some(
      player =>
        player.name.toLocaleLowerCase('pt-BR') ===
        cleanName.toLocaleLowerCase('pt-BR')
    )
  ) {
    setError('Esse jogador já está cadastrado.')
    return
  }

  setSaving(true)
  setError('')

  try {
    await onAdd(cleanName, preview, isGoalkeeper)

    setName('')
    setIsGoalkeeper(false)
    setSelection({ head: 0, face: 0, body: 0 })
    setActivePart('head')
    onDone?.()
  } catch (err) {
    setError(err.message || 'Não foi possível salvar o jogador.')
  } finally {
    setSaving(false)
  }
}

  return (
    <main className="mx-auto min-h-screen w-full max-w-4xl px-3 py-5 sm:px-6 sm:py-8 lg:px-8 lg:py-12">
      <header className="mb-8">
        <div className="flex flex-col gap-1 border-y-2 border-ink py-2 font-mono text-[9px] uppercase tracking-[.15em] sm:flex-row sm:items-center sm:justify-between sm:text-[10px] sm:tracking-[.22em]"><span>Central da pelada · Inscrição</span><span>Cadastro individual</span></div>
        {onBack && <button onClick={onBack} className="mt-5 inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest text-ink/60 hover:text-ink"><ArrowLeft size={15} /> Voltar ao elenco</button>}
        <div className="mt-7"><p className="mb-2 font-mono text-[10px] uppercase tracking-[.25em] text-ink/55">Registro de participante</p><h1 className="font-display text-4xl uppercase leading-[.95] sm:text-5xl lg:text-6xl">Monte seu<br />jogador</h1><p className="mt-3 font-serif text-xl italic text-ink/70">Misture as peças e crie seu personagem da pelada.</p></div>
      </header>

      <form onSubmit={submit} className="min-w-0 border-2 border-ink bg-white/70 p-3 shadow-[3px_3px_0_#181818] sm:p-6 sm:shadow-[5px_5px_0_#181818] lg:p-8">
        <div className="mb-6 flex items-center gap-3 border-b border-ink/20 pb-4"><UserPlus size={21}/><div><h2 className="font-display text-xl uppercase">Sua identificação</h2><p className="font-mono text-[9px] uppercase tracking-wider text-ink/50">Monte o visual em três etapas</p></div></div>

        <div className="grid gap-7 md:grid-cols-[minmax(0,1fr)_250px] md:items-start">
          <section>
           <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
              {TABS.map(tab => { const Icon = tab.icon; const active = activePart === tab.id; return <button key={tab.id} type="button" onClick={() => setActivePart(tab.id)} className={`flex min-h-[76px] flex-col items-center justify-center gap-2 border-2 px-2 py-3 font-mono text-[9px] font-bold uppercase tracking-wide transition ${active ? 'border-ink bg-[#E5E2DC] shadow-[3px_3px_0_#181818]' : 'border-ink/25 bg-white hover:border-ink/70'}`}><Icon size={20}/>{tab.label}</button> })}
            </div>
            <div className="mt-5 border-2 border-ink bg-[#F2E3B8]/50 p-4 sm:p-5">
              <p className="font-mono text-[9px] uppercase tracking-widest text-ink/55">{TABS.find(tab => tab.id === activePart).hint}</p>
              <div className="mt-4 flex items-center justify-between gap-3">
                <button type="button" onClick={() => changeOption(-1)} aria-label="Opção anterior" className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-ink bg-white shadow-[2px_2px_0_#181818]"><ChevronLeft size={24}/></button>
                <div className="min-w-0 text-center"><p className="font-display text-lg uppercase sm:text-xl">{selectedOption.label}</p><p className="mt-1 font-mono text-[9px] uppercase tracking-wider text-ink/45">{String(selectedIndex + 1).padStart(2, '0')} / {String(selectedPart.length).padStart(2, '0')}</p></div>
                <button type="button" onClick={() => changeOption(1)} aria-label="Próxima opção" className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-ink bg-white shadow-[2px_2px_0_#181818]"><ChevronRight size={24}/></button>
              </div>
              <div className="mt-4 flex flex-wrap justify-center gap-2">{selectedPart.map((option, index) => <button key={option.label} type="button" onClick={() => setSelection(current => ({ ...current, [activePart]: index }))} aria-label={option.label} title={option.label} className={`h-3 w-3 rounded-full border border-ink ${selectedIndex === index ? 'scale-125 bg-carmim ring-2 ring-carmim/20' : 'bg-white'}`}/>)}</div>
            </div>
            <div className="mt-5"><label htmlFor="player-name" className="mb-2 block font-mono text-[10px] font-bold uppercase tracking-widest">Nome do jogador</label><input id="player-name" autoFocus value={name} onChange={event => { setName(event.target.value); setError('') }} placeholder="Digite seu nome..." maxLength={32} className="w-full border-2 border-ink bg-white px-4 py-4 font-mono text-sm outline-none focus:shadow-[3px_3px_0_#181818]"/></div>
            <div className="mt-4 flex items-center gap-3 border-2 border-ink bg-[#F2E3B8]/40 p-4">
  <input
    id="player-goalkeeper"
    type="checkbox"
    checked={isGoalkeeper}
    onChange={event => setIsGoalkeeper(event.target.checked)}
    className="h-5 w-5 accent-pine"
  />
  <label htmlFor="player-goalkeeper" className="cursor-pointer">
    <span className="block font-mono text-[10px] font-bold uppercase tracking-widest">
      É goleiro
    </span>
    <span className="mt-1 block font-serif text-sm italic text-ink/60">
      Marque esta opção se o jogador atua como goleiro.
    </span>
  </label>
</div>
          </section>

          <aside className="order-first md:order-none">
            <p className="mb-3 text-center font-mono text-[10px] font-bold uppercase tracking-widest">Prévia do personagem</p>
           <div className="mx-auto w-full max-w-[190px] border-[3px] border-ink bg-[#F2E3B8] p-1.5 shadow-[3px_3px_0_#181818] sm:max-w-[230px] sm:p-2 sm:shadow-[5px_5px_0_#181818]"><img src={preview} alt="Prévia do avatar personalizado" className="block aspect-[6/7] w-full object-contain"/></div>
            <div className="mt-4 space-y-2">{TABS.map(tab => <div key={tab.id} className="flex min-w-0 items-start justify-between gap-2 border-b border-ink/15 pb-2 font-mono text-[9px] uppercase"><span className="text-ink/50">{tab.label}</span><span className="font-bold">{PARTS[tab.id][selection[tab.id]].label}</span></div>)}</div>
          </aside>
        </div>

        {error && <p role="alert" className="mt-5 border border-carmim/40 bg-carmim/10 p-3 font-mono text-[10px] font-bold uppercase text-carmim">{error}</p>}
        <button
  type="submit"
  disabled={saving}
  className="mt-7 inline-flex w-full items-center justify-center gap-2 border-2 border-ink bg-pine px-5 py-4 font-mono text-[10px] font-bold uppercase tracking-widest text-white shadow-[4px_4px_0_#181818] transition hover:brightness-110 disabled:opacity-50"
>
  <Check size={16}/>
  {saving ? 'Salvando...' : 'Salvar jogador'}
</button>
      </form>

      <div className="mt-7 flex flex-col gap-3 border-t-2 border-ink pt-5 sm:flex-row sm:items-center sm:justify-between"><p className="font-serif text-sm italic text-ink/60">Cada jogador terá uma combinação própria de cabeça, rosto e uniforme.</p><button type="button" onClick={onDone} disabled={players.length < 1} className="inline-flex items-center justify-center gap-2 border-2 border-ink bg-carmim px-5 py-4 font-mono text-[10px] font-bold uppercase tracking-widest text-white shadow-[4px_4px_0_#181818] disabled:cursor-not-allowed disabled:opacity-40">Ver elenco ({players.length}) <ArrowLeft className="rotate-180" size={15}/></button></div>
    </main>
  )
}
