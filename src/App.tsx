import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Terminal, 
  User, 
  FileText, 
  Search, 
  Scale, 
  Target, 
  MessageSquare, 
  ChevronRight, 
  Plus, 
  CheckCircle2, 
  AlertTriangle,
  Info,
  Settings as SettingsIcon,
  LogOut,
  Map as MapIcon,
  TreePine,
  ArrowLeft,
  ShieldCheck,
  Zap,
  Eye,
  HelpCircle
} from 'lucide-react';
import { 
  CrimeType, 
  Evidence, 
  GameState, 
  CRIMES_INFO, 
  TreeNode,
  LEVELS,
  SUSPECTS_POOL,
  EVIDENCE_POOL,
  Suspect
} from './types';
import { insertNode } from './lib/treeLogic';
import { cn } from './lib/utils';

// --- Components ---

const Header = ({ level, time, gameState }: { level: number; time: string; gameState: GameState }) => (
  <div className="border-b border-white/10 bg-black/80 backdrop-blur-md p-2 flex justify-between items-center text-[10px] uppercase tracking-widest text-cyber-primary">
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-1">
        <Terminal size={12} />
        <span>NETCITY - DIGITAL CRIMES UNIT</span>
      </div>
      <div className="hidden md:block text-cyber-secondary">CASE: VALERIA #801 - {LEVELS[level - 1]?.title}</div>
    </div>
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-2">
        <Zap size={10} className="animate-pulse" />
        <span>SYNC: {time}</span>
      </div>
      <div className="bg-cyber-primary/20 px-2 py-0.5 border border-cyber-primary/30 rounded">
        LVL {level}
      </div>
    </div>
  </div>
);

const Panel = ({ title, children, className, icon: Icon, accent = "primary" }: { title: string; children: React.ReactNode; className?: string; icon?: any; accent?: "primary" | "secondary" | "accent" | "success" | "danger" }) => {
  const accentColor = {
    primary: "text-cyber-primary border-cyber-primary/30 bg-cyber-primary/10",
    secondary: "text-cyber-secondary border-cyber-secondary/30 bg-cyber-secondary/10",
    accent: "text-cyber-accent border-cyber-accent/30 bg-cyber-accent/10",
    success: "text-cyber-success border-cyber-success/30 bg-cyber-success/10",
    danger: "text-cyber-danger border-cyber-danger/30 bg-cyber-danger/10",
  }[accent];

  return (
    <div className={cn("cyber-panel flex flex-col overflow-hidden", className)}>
      <div className={cn("border-b px-3 py-1.5 flex items-center justify-between", accentColor)}>
        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-tighter">
          {Icon && <Icon size={12} />}
          {title}
        </div>
        <div className="flex gap-1">
          <div className="w-1.5 h-1.5 rounded-full bg-white/20" />
          <div className="w-1.5 h-1.5 rounded-full bg-white/20" />
        </div>
      </div>
      <div className="flex-1 p-3 overflow-auto custom-scrollbar bg-black/20">
        {children}
      </div>
    </div>
  );
};

const TreeVisualization = ({ node, x, y, level = 0 }: { node: TreeNode | null; x: number; y: number; level?: number }) => {
  if (!node) return null;

  const spacingX = 100 / (level + 1);
  const spacingY = 70;

  return (
    <g>
      {node.left && (
        <>
          <line 
            x1={x} y1={y} x2={x - spacingX} y2={y + spacingY} 
            stroke="rgba(0, 242, 255, 0.3)" strokeWidth="1" strokeDasharray="4,2" 
          />
          <TreeVisualization node={node.left} x={x - spacingX} y={y + spacingY} level={level + 1} />
        </>
      )}
      {node.right && (
        <>
          <line 
            x1={x} y1={y} x2={x + spacingX} y2={y + spacingY} 
            stroke="rgba(0, 242, 255, 0.3)" strokeWidth="1" strokeDasharray="4,2" 
          />
          <TreeVisualization node={node.right} x={x + spacingX} y={y + spacingY} level={level + 1} />
        </>
      )}
      <motion.g
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        className="cursor-pointer group"
      >
        <rect 
          x={x - 20} y={y - 15} width="40" height="30" 
          fill="#0a0a0c" stroke="#00f2ff" strokeWidth="1" 
          style={{ filter: 'url(#glow)' }}
        />
        <text 
          x={x} y={y + 5} 
          textAnchor="middle" 
          fontSize="8" 
          fill="#00f2ff" 
          className="font-mono font-bold pointer-events-none"
        >
          {node.evidence.id}
        </text>
        <title>{node.evidence.crimeType}</title>
      </motion.g>
    </g>
  );
};

export default function App() {
  const [gameState, setGameState] = useState<GameState>({
    screen: 'menu',
    level: 1,
    collectedEvidence: [],
    treeRoot: null,
    currentEvidence: null,
    objectives: {
      collectEvidence: false,
      identifySuspect: false,
      classifyCrime: false,
    },
    messages: ["SYSTEM BOOT COMPLETE. DETECTIVE ALEX AUTHORIZED."],
    settings: {
      highContrast: false,
      narration: false,
      detectiveAppearance: 'cyber',
    },
    suspects: SUSPECTS_POOL,
    identifiedSuspectId: null,
  });

  const [time, setTime] = useState("12:00");
  const [viewMode, setViewMode] = useState<'tree' | 'radial'>('tree');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const currentLevel = LEVELS[gameState.level - 1];
  const availableEvidence = EVIDENCE_POOL.filter(e => e.crimeType === currentLevel.crimeType);

  const handleStartGame = () => {
    setGameState(prev => ({ ...prev, screen: 'investigation' }));
  };

  const handleCollectEvidence = (ev: Evidence) => {
    if (!gameState.collectedEvidence.find(e => e.id === ev.id)) {
      setGameState(prev => ({
        ...prev,
        collectedEvidence: [...prev.collectedEvidence, ev],
        messages: [...prev.messages, `EVIDENCE ${ev.id} ACQUIRED. ANALYZE IN LABORATORY.`],
        objectives: { ...prev.objectives, collectEvidence: true }
      }));
      setGameState(prev => ({ ...prev, currentEvidence: ev }));
      setIsAnalyzing(false);
    }
  };

  const handleAnalyze = () => {
    setIsAnalyzing(true);
    setGameState(prev => ({
      ...prev,
      messages: [...prev.messages, `ANALYZING EVIDENCE ${prev.currentEvidence?.id}... SCANNING SUSPECT POOL.`]
    }));
  };

  const handleClassify = (crime: CrimeType) => {
    if (!gameState.currentEvidence || !isAnalyzing || !gameState.objectives.identifySuspect) {
      setGameState(prev => ({
        ...prev,
        messages: [...prev.messages, `ERROR: ANALYSIS INCOMPLETE. IDENTIFY SUSPECT FIRST.`]
      }));
      return;
    }

    if (crime === gameState.currentEvidence.crimeType) {
      const newRoot = insertNode(gameState.treeRoot, gameState.currentEvidence);
      const isLastLevel = gameState.level === LEVELS.length;

      setGameState(prev => ({
        ...prev,
        treeRoot: newRoot,
        messages: [...prev.messages, `SUCCESS. NODE INSERTED. TREE REBALANCED.`],
        level: isLastLevel ? prev.level : prev.level + 1,
        screen: isLastLevel ? 'final' : 'investigation',
        currentEvidence: null,
        identifiedSuspectId: null,
        objectives: {
          collectEvidence: false,
          identifySuspect: false,
          classifyCrime: false,
        }
      }));
      setIsAnalyzing(false);
    } else {
      setGameState(prev => ({
        ...prev,
        messages: [...prev.messages, `ERROR: MISCLASSIFICATION. CHECK LEGAL REQUIREMENTS.`]
      }));
    }
  };

  const handleIdentifySuspect = (suspectId: string) => {
    if (!gameState.currentEvidence) return;
    
    if (suspectId === gameState.currentEvidence.suspectId) {
      setGameState(prev => ({
        ...prev,
        identifiedSuspectId: suspectId,
        messages: [...prev.messages, `SUSPECT IDENTIFIED: ${SUSPECTS_POOL.find(s => s.id === suspectId)?.name}`],
        objectives: { ...prev.objectives, identifySuspect: true }
      }));
    } else {
      setGameState(prev => ({
        ...prev,
        messages: [...prev.messages, `NEGATIVE. SUSPECT PROFILE DOES NOT MATCH EVIDENCE.`]
      }));
    }
  };

  if (gameState.screen === 'menu') {
    return (
      <div className="min-h-screen bg-cyber-bg flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-5xl w-full cyber-panel p-12 relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyber-primary to-transparent animate-pulse" />
          
          <div className="grid md:grid-cols-2 gap-12">
            <div className="space-y-8">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-cyber-primary text-xs tracking-[0.5em] uppercase">
                  <ShieldCheck size={14} />
                  <span>Secure Terminal v2.5</span>
                </div>
                <h1 className="text-6xl font-black text-white tracking-tighter leading-none">
                  CYBER<span className="text-cyber-primary">DETECTIVE</span>
                </h1>
                <p className="text-cyber-secondary text-lg font-light tracking-[0.2em] uppercase">
                  El Árbol de la Verdad
                </p>
              </div>

              <div className="space-y-4">
                <button onClick={handleStartGame} className="w-full cyber-button text-lg py-4 flex items-center justify-between group">
                  <span>Nueva Investigación</span>
                  <ChevronRight className="group-hover:translate-x-1 transition-transform" />
                </button>
                <button onClick={() => setGameState(prev => ({ ...prev, screen: 'help' }))} className="w-full cyber-button-secondary py-3 flex items-center gap-3">
                  <HelpCircle size={18} />
                  <span>Sistema de Ayuda</span>
                </button>
                <button onClick={() => setGameState(prev => ({ ...prev, screen: 'profile' }))} className="w-full border border-white/10 py-3 flex items-center gap-3 hover:bg-white/5 transition-colors uppercase text-xs tracking-widest font-bold">
                  <User size={18} />
                  <span>Perfil del Detective</span>
                </button>
              </div>
            </div>

            <div className="hidden md:block border-l border-white/5 pl-12 space-y-6">
              <h3 className="text-cyber-primary text-sm font-bold uppercase tracking-widest">Estado de NetCity</h3>
              <div className="space-y-4">
                {[
                  { label: "Ciberacoso", value: "88%", color: "text-cyber-danger" },
                  { label: "Casos Resueltos", value: "12", color: "text-cyber-success" },
                  { label: "Nodos en Red", value: "1,024", color: "text-cyber-primary" }
                ].map((stat, i) => (
                  <div key={i} className="bg-white/5 p-4 border border-white/5">
                    <div className="text-[10px] text-white/50 uppercase mb-1">{stat.label}</div>
                    <div className={cn("text-2xl font-black", stat.color)}>{stat.value}</div>
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-white/30 leading-relaxed">
                ADVERTENCIA: El aumento de la toxicidad digital está afectando la convivencia escolar. 
                Se requiere intervención inmediata de la Unidad de Crímenes Digitales.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  if (gameState.screen === 'help') {
    return (
      <div className="min-h-screen bg-cyber-bg p-8 flex items-center justify-center">
        <Panel title="Manual de Operaciones" icon={HelpCircle} className="max-w-3xl w-full h-[80vh]" accent="secondary">
          <div className="space-y-8 p-4">
            <button onClick={() => setGameState(prev => ({ ...prev, screen: 'menu' }))} className="flex items-center gap-2 text-cyber-secondary hover:underline text-xs uppercase mb-4">
              <ArrowLeft size={14} /> Volver al Menú
            </button>
            
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-cyber-secondary uppercase tracking-widest border-b border-cyber-secondary/30 pb-2">1. El Árbol de la Verdad</h2>
              <p className="text-sm text-white/70 leading-relaxed">
                Cada incidente es un nodo. El sistema utiliza un **Árbol AVL** para organizar los casos. 
                Esto significa que el árbol se auto-balancea para mantener la eficiencia en la búsqueda de la verdad.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-cyber-secondary uppercase tracking-widest border-b border-cyber-secondary/30 pb-2">2. Capas de Investigación</h2>
              <div className="grid grid-cols-2 gap-4">
                {LEVELS.map(lvl => (
                  <div key={lvl.id} className="bg-white/5 p-3 border border-white/10">
                    <div className="text-cyber-primary text-[10px] font-bold uppercase mb-1">Capa {lvl.id}</div>
                    <div className="text-xs font-bold text-white mb-1">{lvl.crimeType}</div>
                    <div className="text-[10px] text-white/50">{lvl.law}</div>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-cyber-secondary uppercase tracking-widest border-b border-cyber-secondary/30 pb-2">3. Cómo Investigar</h2>
              <ul className="space-y-2 text-sm text-white/70">
                <li>• **Recolectar:** Intercepta señales digitales para obtener evidencias.</li>
                <li>• **Identificar:** Compara la evidencia con los perfiles de sospechosos.</li>
                <li>• **Clasificar:** Determina el delito según el Código Penal Colombiano.</li>
              </ul>
            </section>
          </div>
        </Panel>
      </div>
    );
  }

  if (gameState.screen === 'profile') {
    return (
      <div className="min-h-screen bg-cyber-bg p-8 flex items-center justify-center">
        <Panel title="Perfil del Detective" icon={User} className="max-w-2xl w-full" accent="accent">
          <div className="space-y-8 p-4">
            <button onClick={() => setGameState(prev => ({ ...prev, screen: 'menu' }))} className="flex items-center gap-2 text-cyber-accent hover:underline text-xs uppercase">
              <ArrowLeft size={14} /> Volver al Menú
            </button>

            <div className="flex items-center gap-8">
              <div className="w-32 h-32 border-2 border-cyber-accent bg-cyber-accent/10 flex items-center justify-center">
                <User size={64} className="text-cyber-accent" />
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-black text-white uppercase">Alex</h2>
                <div className="text-cyber-accent text-xs tracking-widest uppercase">Especialista en Árboles de Decisión</div>
                <div className="flex gap-2 pt-2">
                  <div className="bg-cyber-accent/20 px-2 py-1 text-[8px] border border-cyber-accent/30">RANK: SENIOR</div>
                  <div className="bg-cyber-accent/20 px-2 py-1 text-[8px] border border-cyber-accent/30">XP: 4,500</div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-xs font-bold text-cyber-accent uppercase tracking-widest">Apariencia del Sistema</h3>
              <div className="grid grid-cols-3 gap-4">
                {(['classic', 'cyber', 'noir'] as const).map(style => (
                  <button 
                    key={style}
                    onClick={() => setGameState(prev => ({ ...prev, settings: { ...prev.settings, detectiveAppearance: style } }))}
                    className={cn(
                      "p-4 border text-[10px] uppercase font-bold transition-all",
                      gameState.settings.detectiveAppearance === style 
                        ? "border-cyber-accent bg-cyber-accent text-black" 
                        : "border-white/10 hover:border-cyber-accent/50"
                    )}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Panel>
      </div>
    );
  }

  if (gameState.screen === 'final') {
    return (
      <div className="min-h-screen bg-cyber-bg p-8 flex items-center justify-center">
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-3xl w-full cyber-panel p-12 text-center space-y-8"
        >
          <div className="w-24 h-24 bg-cyber-success/20 border-2 border-cyber-success rounded-full flex items-center justify-center mx-auto">
            <ShieldCheck size={48} className="text-cyber-success" />
          </div>
          <div className="space-y-2">
            <h1 className="text-5xl font-black text-white uppercase tracking-tighter">Caso Resuelto</h1>
            <p className="text-cyber-success text-sm tracking-[0.3em] uppercase">NetCity está segura por ahora</p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-left">
            <div className="bg-white/5 p-6 border border-white/10 space-y-4">
              <h3 className="text-cyber-primary text-xs font-bold uppercase border-b border-cyber-primary/20 pb-2">Reporte del Árbol</h3>
              <div className="space-y-2 text-[10px] text-white/70">
                <div className="flex justify-between"><span>Nodos Totales:</span> <span className="text-cyber-primary">4</span></div>
                <div className="flex justify-between"><span>Estructura:</span> <span className="text-cyber-primary">AVL Balanceado</span></div>
                <div className="flex justify-between"><span>Eficiencia:</span> <span className="text-cyber-primary">O(log n)</span></div>
              </div>
            </div>
            <div className="bg-white/5 p-6 border border-white/10 space-y-4">
              <h3 className="text-cyber-secondary text-xs font-bold uppercase border-b border-cyber-secondary/20 pb-2">Impacto Legal</h3>
              <div className="space-y-2 text-[10px] text-white/70">
                <div className="flex justify-between"><span>Delitos:</span> <span className="text-cyber-secondary">4</span></div>
                <div className="flex justify-between"><span>Leyes:</span> <span className="text-cyber-secondary">Art. 220, 221, L1273</span></div>
                <div className="flex justify-between"><span>Justicia:</span> <span className="text-cyber-secondary">Aplicada</span></div>
              </div>
            </div>
          </div>

          <p className="text-white/50 text-xs leading-relaxed max-w-xl mx-auto italic">
            "Lo que comenzó como una broma terminó en un historial criminal digital. 
            El Árbol de la Verdad ha revelado cómo el acoso escala y destruye vidas."
          </p>

          <button onClick={() => window.location.reload()} className="cyber-button text-lg px-12 py-4">
            Reiniciar Sistema
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cyber-bg flex flex-col overflow-hidden">
      <Header level={gameState.level} time={time} gameState={gameState} />
      
      <main className="flex-1 grid grid-cols-12 gap-3 p-3 overflow-hidden">
        {/* Left Column: Dossier & Evidence */}
        <div className="col-span-3 flex flex-col gap-3 overflow-hidden">
          <Panel title="Dossier: Valeria" icon={User} className="h-1/3" accent="primary">
            <div className="flex gap-4 mb-4">
              <div className="w-20 h-24 border border-cyber-primary/30 bg-cyber-primary/5 flex items-center justify-center overflow-hidden">
                <img src="https://picsum.photos/seed/valeria/200/300" alt="Victim" className="w-full h-full object-cover grayscale opacity-70" referrerPolicy="no-referrer" />
              </div>
              <div className="flex-1 space-y-1">
                <div className="text-[10px] font-bold text-white uppercase">Valeria #801</div>
                <div className="text-[8px] text-cyber-primary/70">ESTADO: BAJO ATAQUE</div>
                <div className="h-1 w-full bg-white/5 mt-2 rounded-full overflow-hidden">
                  <div className="h-full bg-cyber-danger w-3/4 animate-pulse" />
                </div>
              </div>
            </div>
            <div className="text-[9px] text-white/60 leading-relaxed italic">
              "{currentLevel.situation}"
            </div>
          </Panel>

          <Panel title="Evidencias Recolectadas" icon={Search} className="flex-1" accent="primary">
            <div className="space-y-2">
              {gameState.collectedEvidence.length === 0 && (
                <div className="flex flex-col items-center justify-center h-32 opacity-20">
                  <Search size={32} />
                  <div className="text-[8px] mt-2 uppercase">Buscando Señales...</div>
                </div>
              )}
              {gameState.collectedEvidence.map(ev => (
                <button 
                  key={ev.id} 
                  onClick={() => setGameState(prev => ({ ...prev, currentEvidence: ev }))}
                  className={cn(
                    "w-full text-left p-2 border text-[9px] transition-all",
                    gameState.currentEvidence?.id === ev.id 
                      ? "border-cyber-primary bg-cyber-primary text-black" 
                      : "border-white/10 hover:border-cyber-primary/50"
                  )}
                >
                  <div className="flex justify-between font-bold mb-1">
                    <span>{ev.id}</span>
                    <span className="opacity-70">{ev.type}</span>
                  </div>
                  <div className="truncate opacity-80">{ev.title}</div>
                </button>
              ))}
            </div>
          </Panel>
        </div>

        {/* Center Column: Tree & Map */}
        <div className="col-span-6 flex flex-col gap-3 overflow-hidden">
          <Panel 
            title={viewMode === 'tree' ? "Estructura del Delito (AVL)" : "Mapa de Capas de NetCity"} 
            icon={viewMode === 'tree' ? TreePine : MapIcon} 
            className="flex-1 relative"
            accent="primary"
          >
            <div className="absolute top-2 right-2 flex gap-2 z-10">
              <button onClick={() => setViewMode('tree')} className={cn("p-1.5 border transition-all", viewMode === 'tree' ? "border-cyber-primary bg-cyber-primary text-black" : "border-white/10")}>
                <TreePine size={14} />
              </button>
              <button onClick={() => setViewMode('radial')} className={cn("p-1.5 border transition-all", viewMode === 'radial' ? "border-cyber-primary bg-cyber-primary text-black" : "border-white/10")}>
                <MapIcon size={14} />
              </button>
            </div>

            <div className="w-full h-full flex items-center justify-center">
              {viewMode === 'tree' ? (
                <svg width="100%" height="100%" viewBox="0 0 400 300" className="max-w-full max-h-full">
                  <defs>
                    <filter id="glow">
                      <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                      <feMerge>
                        <feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/>
                      </feMerge>
                    </filter>
                  </defs>
                  {gameState.treeRoot ? (
                    <TreeVisualization node={gameState.treeRoot} x={200} y={40} />
                  ) : (
                    <g className="opacity-20">
                      <TreePine x={180} y={130} size={40} />
                      <text x="200" y="180" textAnchor="middle" fill="#00f2ff" fontSize="10" className="uppercase tracking-widest">Esperando Datos...</text>
                    </g>
                  )}
                </svg>
              ) : (
                <div className="relative w-72 h-72 flex items-center justify-center">
                  {[1, 2, 3, 4].map(l => (
                    <div 
                      key={l} 
                      className={cn(
                        "absolute border rounded-full transition-all duration-1000",
                        gameState.level === l ? "border-cyber-primary shadow-[0_0_20px_rgba(0,242,255,0.2)]" : "border-white/5"
                      )}
                      style={{ width: `${l * 25}%`, height: `${l * 25}%` }}
                    />
                  ))}
                  <div className="text-center space-y-1 z-10">
                    <div className="text-cyber-primary text-[10px] font-bold uppercase tracking-widest">Capa Actual</div>
                    <div className="text-white text-lg font-black uppercase tracking-tighter">{currentLevel.title.split(':')[1]}</div>
                  </div>
                </div>
              )}
            </div>
          </Panel>

          <div className="h-32 grid grid-cols-2 gap-3">
            <Panel title="Terminal de Mensajes" icon={MessageSquare} accent="secondary">
              <div className="text-[9px] leading-relaxed text-cyber-secondary font-mono">
                <span className="opacity-50 mr-2">[{time}]</span>
                {gameState.messages[gameState.messages.length - 1]}
              </div>
            </Panel>
            <Panel title="Objetivos de Capa" icon={Target} accent="secondary">
              <div className="space-y-2">
                {[
                  { label: "Recolectar Evidencia", done: gameState.objectives.collectEvidence },
                  { label: "Identificar Sospechoso", done: gameState.objectives.identifySuspect },
                  { label: "Clasificar Delito", done: gameState.objectives.classifyCrime }
                ].map((obj, i) => (
                  <div key={i} className={cn("flex items-center gap-2 text-[9px] transition-all", obj.done ? "text-cyber-success opacity-100" : "text-white/40")}>
                    {obj.done ? <CheckCircle2 size={10} /> : <div className="w-2.5 h-2.5 border border-white/20" />}
                    <span className={obj.done ? "line-through" : ""}>{obj.label}</span>
                  </div>
                ))}
              </div>
            </Panel>
          </div>
        </div>

        {/* Right Column: Legal & Suspects */}
        <div className="col-span-3 flex flex-col gap-3 overflow-hidden">
          <Panel title="Laboratorio Legal" icon={Scale} className="h-1/2" accent="secondary">
            {gameState.currentEvidence ? (
              <div className="space-y-4">
                <div className="border-b border-cyber-secondary/30 pb-2">
                  <div className="text-cyber-secondary text-xs font-bold uppercase tracking-widest">
                    {gameState.currentEvidence.crimeType}
                  </div>
                  <div className="text-[8px] text-white/40 uppercase">Código Penal Colombiano</div>
                </div>
                {!isAnalyzing ? (
                  <div className="space-y-4">
                    <div className="bg-black/40 p-3 border border-white/5 text-[9px] italic text-white/50">
                      "{gameState.currentEvidence.content}"
                    </div>
                    <button 
                      onClick={handleAnalyze}
                      className="w-full cyber-button-secondary py-3 flex items-center justify-center gap-2"
                    >
                      <Search size={14} />
                      <span>Iniciar Análisis Digital</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-[9px] text-white/70 leading-relaxed">
                      {CRIMES_INFO[gameState.currentEvidence.crimeType].description}
                    </p>
                    <div className="space-y-2">
                      <div className="text-[8px] font-bold text-cyber-secondary uppercase opacity-50">Requisitos del Tipo:</div>
                      {CRIMES_INFO[gameState.currentEvidence.crimeType].requirements.map((req, i) => (
                        <div key={i} className="flex items-center gap-2 text-[9px] text-white/80">
                          <CheckCircle2 size={10} className={gameState.objectives.identifySuspect ? "text-cyber-success" : "text-white/20"} />
                          <span>{req}</span>
                        </div>
                      ))}
                    </div>
                    <button 
                      onClick={() => handleClassify(gameState.currentEvidence!.crimeType)}
                      disabled={!gameState.objectives.identifySuspect}
                      className={cn(
                        "w-full py-2 text-[10px] uppercase font-bold transition-all",
                        gameState.objectives.identifySuspect 
                          ? "cyber-button-secondary" 
                          : "border border-white/10 text-white/20 cursor-not-allowed"
                      )}
                    >
                      {gameState.objectives.identifySuspect ? "Insertar en Árbol de la Verdad" : "Identifique al Sospechoso"}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center opacity-20 text-center">
                <Scale size={32} />
                <div className="text-[8px] mt-2 uppercase">Esperando Análisis...</div>
              </div>
            )}
          </Panel>

          <Panel title="Base de Sospechosos" icon={Eye} className="flex-1" accent="accent">
            <div className="space-y-3">
              {isAnalyzing && gameState.currentEvidence ? (
                gameState.suspects.map(suspect => (
                  <button 
                    key={suspect.id}
                    onClick={() => handleIdentifySuspect(suspect.id)}
                    className={cn(
                      "w-full flex gap-3 p-2 border text-left transition-all",
                      gameState.identifiedSuspectId === suspect.id 
                        ? "border-cyber-success bg-cyber-success/20" 
                        : "border-white/5 hover:border-cyber-accent/50"
                    )}
                  >
                    <img src={suspect.avatar} alt={suspect.name} className="w-10 h-10 bg-black border border-white/10 grayscale" />
                    <div className="flex-1 overflow-hidden">
                      <div className="text-[10px] font-bold text-white truncate">{suspect.name}</div>
                      <div className="text-[8px] text-cyber-accent uppercase tracking-tighter">{suspect.alias}</div>
                    </div>
                  </button>
                ))
              ) : !gameState.currentEvidence ? (
                <div className="space-y-3">
                  {availableEvidence.map(ev => (
                    <button 
                      key={ev.id}
                      onClick={() => handleCollectEvidence(ev)}
                      className="w-full cyber-button flex items-center justify-between group"
                    >
                      <span className="text-[10px]">Interceptar {ev.id}</span>
                      <Zap size={12} className="group-hover:text-cyber-primary animate-pulse" />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center opacity-20 text-center py-8">
                  <AlertTriangle size={24} />
                  <div className="text-[8px] mt-2 uppercase">Inicie Análisis para Ver Perfiles</div>
                </div>
              )}
            </div>
          </Panel>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-black/80 p-1 flex justify-between items-center text-[8px] uppercase tracking-widest text-white/30">
        <div className="flex gap-6 px-4">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-cyber-success shadow-[0_0_5px_#10b981]" />
            <span>Detective Alex Online</span>
          </div>
          <span>NetCity Grid: Stable</span>
        </div>
        <div className="flex gap-6 px-4">
          <span className="text-cyber-primary">O(log n) Search Active</span>
          <span>© 2026 Digital Crimes Unit</span>
        </div>
      </footer>
    </div>
  );
}
