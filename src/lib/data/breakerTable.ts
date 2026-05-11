// Tabela de disjuntores comerciais - WattGrid

export interface BreakerSpec {
  corrente: number; // A nominal
  polos: number;
  curva: 'B' | 'C' | 'D';
  capacidadeRuptura: number; // kA
}

// Correntes nominais comerciais de disjuntores (NBR IEC 60898)
export const BREAKER_NOMINAL_CURRENTS = [6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125];

// Tabela de disjuntores comerciais
export const BREAKER_TABLE: BreakerSpec[] = [
  // Curva C (uso geral)
  { corrente: 6,   polos: 1, curva: 'C', capacidadeRuptura: 5 },
  { corrente: 10,  polos: 1, curva: 'C', capacidadeRuptura: 5 },
  { corrente: 16,  polos: 1, curva: 'C', capacidadeRuptura: 5 },
  { corrente: 20,  polos: 1, curva: 'C', capacidadeRuptura: 5 },
  { corrente: 25,  polos: 1, curva: 'C', capacidadeRuptura: 5 },
  { corrente: 32,  polos: 1, curva: 'C', capacidadeRuptura: 5 },
  { corrente: 40,  polos: 1, curva: 'C', capacidadeRuptura: 5 },
  { corrente: 50,  polos: 1, curva: 'C', capacidadeRuptura: 10 },
  { corrente: 63,  polos: 1, curva: 'C', capacidadeRuptura: 10 },
  { corrente: 80,  polos: 1, curva: 'C', capacidadeRuptura: 10 },
  { corrente: 100, polos: 1, curva: 'C', capacidadeRuptura: 10 },
  { corrente: 125, polos: 1, curva: 'C', capacidadeRuptura: 10 },
  // Curva B (resistivo)
  { corrente: 6,   polos: 1, curva: 'B', capacidadeRuptura: 5 },
  { corrente: 10,  polos: 1, curva: 'B', capacidadeRuptura: 5 },
  { corrente: 16,  polos: 1, curva: 'B', capacidadeRuptura: 5 },
  { corrente: 20,  polos: 1, curva: 'B', capacidadeRuptura: 5 },
  { corrente: 25,  polos: 1, curva: 'B', capacidadeRuptura: 5 },
  { corrente: 32,  polos: 1, curva: 'B', capacidadeRuptura: 5 },
  // Curva D (motores)
  { corrente: 6,   polos: 1, curva: 'D', capacidadeRuptura: 10 },
  { corrente: 10,  polos: 1, curva: 'D', capacidadeRuptura: 10 },
  { corrente: 16,  polos: 1, curva: 'D', capacidadeRuptura: 10 },
  { corrente: 20,  polos: 1, curva: 'D', capacidadeRuptura: 10 },
  { corrente: 25,  polos: 1, curva: 'D', capacidadeRuptura: 10 },
  { corrente: 32,  polos: 1, curva: 'D', capacidadeRuptura: 10 },
  { corrente: 40,  polos: 1, curva: 'D', capacidadeRuptura: 10 },
  { corrente: 50,  polos: 1, curva: 'D', capacidadeRuptura: 10 },
  { corrente: 63,  polos: 1, curva: 'D', capacidadeRuptura: 10 },
];

// Selecionar disjuntor baseado na corrente de projeto
// Regra: I_b ≤ I_n ≤ I_z (NBR 5410)
export function selectBreaker(correnteProjeto: number): number {
  for (const corrente of BREAKER_NOMINAL_CURRENTS) {
    if (corrente >= correnteProjeto) {
      return corrente;
    }
  }
  return BREAKER_NOMINAL_CURRENTS[BREAKER_NOMINAL_CURRENTS.length - 1];
}

// Verificar compatibilidade disjuntor x cabo
// I_2 ≤ 1.45 × I_z
export function isBreakerCompatible(breakerCurrent: number, cableAmpacity: number): boolean {
  const i2 = breakerCurrent * 1.45; // Corrente convencional de atuação
  return i2 <= 1.45 * cableAmpacity;
}

// Sugerir curva do disjuntor baseado no tipo de carga
export function suggestBreakerCurve(tipoCircuito: string): 'B' | 'C' | 'D' {
  switch (tipoCircuito) {
    case 'iluminacao':
    case 'tomada':
    case 'chuveiro':
      return 'C';
    case 'motor':
      return 'D';
    default:
      return 'C';
  }
}

