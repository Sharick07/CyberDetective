export enum CrimeType {
  INJURIA = "Injuria (Art. 220)",
  CALUMNIA = "Calumnia (Art. 221)",
  SUPLANTACION = "Suplantación de Identidad (Ley 1273)",
  HOSTIGAMIENTO = "Hostigamiento Digital",
  NONE = "Sin Clasificar"
}

export interface Suspect {
  id: string;
  name: string;
  alias: string;
  avatar: string;
  description: string;
}

export interface Evidence {
  id: string;
  title: string;
  description: string;
  content: string;
  type: 'tweet' | 'message' | 'email' | 'capture';
  crimeType: CrimeType;
  severity: number; // Used for tree ordering (e.g., 1-100)
  suspectId: string;
}

export interface TreeNode {
  id: string;
  evidence: Evidence;
  left: TreeNode | null;
  right: TreeNode | null;
  height: number;
}

export interface GameLevel {
  id: number;
  title: string;
  situation: string;
  objective: string;
  crimeType: CrimeType;
  penalty: string;
  law: string;
}

export interface GameState {
  screen: 'menu' | 'investigation' | 'final' | 'help' | 'profile';
  level: number;
  collectedEvidence: Evidence[];
  treeRoot: TreeNode | null;
  currentEvidence: Evidence | null;
  objectives: {
    collectEvidence: boolean;
    identifySuspect: boolean;
    classifyCrime: boolean;
  };
  messages: string[];
  settings: {
    highContrast: boolean;
    narration: boolean;
    detectiveAppearance: 'classic' | 'cyber' | 'noir';
  };
  suspects: Suspect[];
  identifiedSuspectId: string | null;
}

export const LEVELS: GameLevel[] = [
  {
    id: 1,
    title: "Capa 1: Las primeras señales",
    situation: "Valeria comienza a recibir mensajes ofensivos en redes sociales. Parecen bromas aisladas, pero se repiten.",
    objective: "Recolectar capturas, identificar al usuario y clasificar la agresión.",
    crimeType: CrimeType.INJURIA,
    law: "Artículo 220 del Código Penal Colombiano",
    penalty: "Multa o sanciones legales por afectar el buen nombre."
  },
  {
    id: 2,
    title: "Capa 2: El rumor viral",
    situation: "Publicaciones falsas circulan sobre Valeria. Estudiantes comparten rumores que dañan su reputación.",
    objective: "Identificar la publicación original y rastrear quién inició el rumor.",
    crimeType: CrimeType.CALUMNIA,
    law: "Artículo 221 del Código Penal Colombiano",
    penalty: "Multas o sanciones por difundir acusaciones falsas."
  },
  {
    id: 3,
    title: "Capa 3: La cuenta fantasma",
    situation: "Un perfil falso usa la foto de Valeria para publicar contenido ofensivo y atacar a otros.",
    objective: "Analizar el perfil, rastrear la IP de creación e identificar al suplantador.",
    crimeType: CrimeType.SUPLANTACION,
    law: "Ley 1273 de 2009 (Delitos Informáticos)",
    penalty: "Sanciones penales y multas según el daño causado."
  },
  {
    id: 4,
    title: "Capa 4: El ataque coordinado",
    situation: "Varias cuentas atacan a Valeria simultáneamente con comentarios humillantes y patrones repetitivos.",
    objective: "Identificar cuentas vinculadas y encontrar al responsable principal.",
    crimeType: CrimeType.HOSTIGAMIENTO,
    law: "Delitos de amenazas o hostigamiento reiterado",
    penalty: "Sanciones penales y procesos judiciales graves."
  }
];

export const CRIMES_INFO = {
  [CrimeType.INJURIA]: {
    article: "Art. 220",
    description: "Afectación del buen nombre mediante ofensas directas o deshonra.",
    requirements: ["Intención ofensiva", "Repetición", "Daño reputacional"]
  },
  [CrimeType.CALUMNIA]: {
    article: "Art. 221",
    description: "Imputación falsa de un delito a otra persona.",
    requirements: ["Acusación falsa", "Conocimiento de falsedad", "Difusión"]
  },
  [CrimeType.SUPLANTACION]: {
    article: "Ley 1273",
    description: "Uso de identidad ajena para causar daño o beneficio propio.",
    requirements: ["Uso de perfil falso", "Engaño", "Perjuicio"]
  },
  [CrimeType.HOSTIGAMIENTO]: {
    article: "Art. 134B",
    description: "Conducta reiterada de asedio o persecución digital.",
    requirements: ["Reiteración", "Asedio", "Temor en la víctima"]
  },
  [CrimeType.NONE]: {
    article: "N/A",
    description: "Selecciona una evidencia para analizar.",
    requirements: []
  }
};

export const SUSPECTS_POOL: Suspect[] = [
  { id: "S1", name: "Mateo R.", alias: "DarkKnight", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Mateo", description: "Compañero de clase, experto en informática." },
  { id: "S2", name: "Camila L.", alias: "QueenC", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Camila", description: "Ex-amiga de Valeria, resentida por un malentendido." },
  { id: "S3", name: "Anon_7834", alias: "GhostUser", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Anon", description: "Cuenta anónima con patrones de conexión desde la escuela." }
];

export const EVIDENCE_POOL: Evidence[] = [
  { id: "EV1", title: "DM Hostil", description: "Instagram Direct", content: "No sirves para nada, Valeria. Todos se ríen de ti.", type: 'message', crimeType: CrimeType.INJURIA, severity: 15, suspectId: "S2" },
  { id: "EV2", title: "Post Difamatorio", description: "Facebook Wall", content: "Valeria copió en el examen final, tengo pruebas.", type: 'capture', crimeType: CrimeType.CALUMNIA, severity: 35, suspectId: "S1" },
  { id: "EV3", title: "Perfil Espejo", description: "Twitter Profile", content: "Cuenta @ValeriaReal_ usando mis fotos privadas.", type: 'capture', crimeType: CrimeType.SUPLANTACION, severity: 65, suspectId: "S3" },
  { id: "EV4", title: "Spam Masivo", description: "WhatsApp Group", content: "Enviando 50 mensajes por minuto: 'Retírate de la escuela'.", type: 'message', crimeType: CrimeType.HOSTIGAMIENTO, severity: 85, suspectId: "S1" }
];
