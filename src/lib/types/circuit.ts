// Tipos para circuitos elétricos - WattGrid
// Baseado na NBR 5410

export type FaseType = 'monofasico' | 'bifasico' | 'trifasico';
export type ConductorMaterial = 'cobre' | 'aluminio';
export type InstalationMethod = 'B1' | 'B2' | 'C' | 'D' | 'E' | 'F' | 'G';
export type BreakerCurve = 'B' | 'C' | 'D';
export type ValidationLevel = 'ok' | 'warning' | 'error';
export type CircuitType = 'iluminacao' | 'tomada' | 'chuveiro' | 'ar_condicionado' | 'motor' | 'tomada_especial' | 'outro';

export interface ValidationResult {
  level: ValidationLevel;
  message: string;
  field: string;
  code: string;
}

export interface Circuit {
  id: string;
  ambiente: string;
  carga: string;
  tipo: CircuitType;
  potencia: number; // W
  tensao: number; // V
  fases: FaseType;
  fatorPotencia: number;
  distancia: number; // metros
  quantidade: number;
  
  // Calculados automaticamente
  corrente: number; // A
  disjuntor: number; // A (nominal sugerido)
  bitola: number; // mm²
  quedaTensao: number; // %
  potenciaAparente: number; // VA
  correnteCorrigida: number; // A com fatores de correção
  
  // Validação
  validations: ValidationResult[];
  status: ValidationLevel;
}

export interface CircuitDefaults {
  tensao: number;
  fases: FaseType;
  fatorPotencia: number;
  materialCondutor: ConductorMaterial;
  metodoInstalacao: InstalationMethod;
  temperaturaAmbiente: number;
  curvaDisjuntor: BreakerCurve;
}

export const DEFAULT_CIRCUIT_VALUES: CircuitDefaults = {
  tensao: 220,
  fases: 'monofasico',
  fatorPotencia: 0.92,
  materialCondutor: 'cobre',
  metodoInstalacao: 'B1',
  temperaturaAmbiente: 30,
  curvaDisjuntor: 'C',
};

export function createEmptyCircuit(id: string): Circuit {
  return {
    id,
    ambiente: '',
    carga: '',
    tipo: 'tomada',
    potencia: 0,
    tensao: DEFAULT_CIRCUIT_VALUES.tensao,
    fases: DEFAULT_CIRCUIT_VALUES.fases,
    fatorPotencia: DEFAULT_CIRCUIT_VALUES.fatorPotencia,
    distancia: 10,
    quantidade: 1,
    corrente: 0,
    disjuntor: 0,
    bitola: 0,
    quedaTensao: 0,
    potenciaAparente: 0,
    correnteCorrigida: 0,
    validations: [],
    status: 'ok',
  };
}
