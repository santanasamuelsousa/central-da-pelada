import { useState } from 'react'
import { ArrowLeft, ArrowRight, GitBranch, Crown, Check } from 'lucide-react'

const formats = [
  {
    id: 'rei-da-quadra',
    number: '01',
    title: 'REI DA QUADRA',
    subtitle: 'Venceu, permanece. Perdeu, vai para a fila.',
    description: 'Formato de sequência de desafios: a equipe vencedora permanece em quadra, enquanto a equipe derrotada volta para o fim da fila. Os resultados também alimentam a classificação.',
    detail: 'PERMANÊNCIA + CLASSIFICAÇÃO',
    icon: Crown,
  },
  {
    id: 'mata-mata',
    number: '02',
    title: 'MATA-MATA',
    subtitle: 'Venceu, avançou. Perdeu, está fora.',
    description: 'Confrontos eliminatórios em que cada partida define quem continua na disputa até a final. A chave define o caminho das equipes até o título.',
    detail: 'ELIMINAÇÃO DIRETA',
    icon: GitBranch,
  },
]

export default function TournamentFormat({ onBack, onContinue }) {
  const [selectedFormat, setSelectedFormat] = useState(null)
  const selected = formats.find(item => item.id === selectedFormat)

  return (
    <main className="min-h-screen bg-paper px-4 py-8 text-ink sm:px-8 sm:py-12">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 border-b-2 border-ink pb-6 sm:mb-10">
          <div className="mb-5 flex items-center justify-between gap-4"><span className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-ink/60">Organização da pelada / Etapa 04</span><span className="border border-ink px-3 py-1 font-mono text-[10px] font-bold tracking-widest">FORMATO DA COMPETIÇÃO</span></div>
          <button onClick={onBack} className="mb-6 inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest text-ink/60 hover:text-ink"><ArrowLeft size={15}/> Voltar à geração de times</button>
          <p className="mb-2 font-mono text-xs font-bold uppercase tracking-[0.18em] text-carmim">Times formados. Agora, defina a disputa.</p>
          <h1 className="max-w-3xl font-display text-4xl uppercase leading-[0.95] tracking-tight sm:text-6xl">Como será a <span className="text-carmim">competição?</span></h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink/70 sm:text-base">Escolha um dos formatos para organizar os confrontos entre as equipes sorteadas.</p>
        </header>

        <section aria-label="Escolha do formato" className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
          {formats.map(format => {
            const isSelected = selectedFormat === format.id
            const Icon = format.icon
            return <button key={format.id} type="button" aria-pressed={isSelected} onClick={() => setSelectedFormat(format.id)} className={`group relative flex min-h-[340px] flex-col border-2 p-6 text-left transition-all duration-200 sm:min-h-[390px] sm:p-8 ${isSelected ? 'border-carmim bg-ink text-paper shadow-[8px_8px_0_0_#C81E1E] -translate-y-1' : 'border-ink bg-[#F0EDE7] text-ink shadow-[6px_6px_0_0_#181818] hover:-translate-y-1 hover:shadow-[8px_8px_0_0_#181818]'}`}>
              <div className="mb-8 flex w-full items-start justify-between"><span className={`font-mono text-xs font-bold tracking-[0.2em] ${isSelected ? 'text-paper/55' : 'text-ink/45'}`}>FORMATO {format.number}</span><span className={`flex h-12 w-12 items-center justify-center border-2 ${isSelected ? 'border-carmim bg-carmim text-white' : 'border-ink bg-paper text-ink'}`}><Icon size={25} strokeWidth={2.2}/></span></div>
              <div className="mb-5"><h2 className="font-display text-3xl uppercase leading-[0.95] tracking-tight sm:text-4xl">{format.title}</h2><p className={`mt-3 font-mono text-xs font-bold uppercase tracking-wide ${isSelected ? 'text-carmim' : 'text-pine'}`}>{format.subtitle}</p></div>
              <p className={`max-w-md text-sm leading-relaxed ${isSelected ? 'text-paper/75' : 'text-ink/70'}`}>{format.description}</p>
              <div className={`mt-auto flex items-center justify-between border-t pt-5 ${isSelected ? 'border-paper/25' : 'border-ink/25'}`}><span className={`font-mono text-[10px] font-bold tracking-[0.16em] ${isSelected ? 'text-paper/55' : 'text-ink/50'}`}>{format.detail}</span><span className={`flex h-9 w-9 items-center justify-center border ${isSelected ? 'border-carmim bg-carmim text-white' : 'border-ink text-ink group-hover:bg-ink group-hover:text-paper'}`}>{isSelected ? <Check size={18}/> : <ArrowRight size={18}/>}</span></div>
            </button>
          })}
        </section>

        <footer className="mt-9 flex flex-col gap-4 border-t-2 border-ink pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-xs uppercase tracking-wide text-ink/55">{selected ? `Formato selecionado: ${selected.title}` : 'Selecione um dos formatos para continuar'}</p>
          <button type="button" disabled={!selectedFormat} onClick={() => onContinue(selectedFormat)} className="flex items-center justify-center gap-3 border-2 border-ink bg-carmim px-6 py-4 font-mono text-xs font-bold uppercase tracking-[0.14em] text-white shadow-[4px_4px_0_0_#181818] transition hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_0_#181818] disabled:cursor-not-allowed disabled:border-ink/30 disabled:bg-ink/15 disabled:text-ink/35 disabled:shadow-none">Continuar <ArrowRight size={16}/></button>
        </footer>
      </div>
    </main>
  )
}
