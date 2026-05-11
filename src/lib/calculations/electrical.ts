// Motor de cálculos elétricos - WattGrid
// Baseado na NBR 5410

import { FaseType, ConductorMaterial } from '../types/circuit';
import { WIRE_TABLE, RESISTIVITY, TEMP_CORRECTION_FACTORS, GROUPING_FACTORS, MINIMUM_SECTIONS } from '../data/wireTable';
import { BREAKER_NOMINAL_CURRENTS } from '../data/breakerTable';

// ============================================
// CÁLCULO DE CORRENTE
// ============================================

/**
 * Calcula corrente de projeto
 * Monofásico: I = P / (V × FP)
 * Bifásico: I = P / (V × FP × √2)  
 * Trifásico: I = P / (V × FP × √3)
 */
export function calcularCorrente(
  potencia: number, // W
  tensao: number, // V
  fatorPotencia: number,
  fases: FaseType
): number {
  if (potencia <= 0 || tensao <= 0 || fatorPotencia <= 0) return 0;
  
  switch (fases) {
    case 'monofasico':
      return potencia / (tensao * fatorPotencia);
    case 'bifasico':
      return potencia / (tensao * fatorPotencia * Math.SQRT2);
    case 'trifasico':
      return potencia / (tensao * fatorPotencia * Math.sqrt(3));
    default:
      return potencia / (tensao * fatorPotencia);
  }
}

/**
 * Calcula corrente corrigida com fatores de correção
 */
export function calcularCorrenteCorrigida(
  corrente: number,
  temperatura: number = 30,
  circuitosAgrupados: number = 1
): number {
  const fatorTemp = TEMP_CORRECTION_FACTORS[temperatura] || 1.0;
  const fatorAgrup = GROUPING_FACTORS[circuitosAgrupados] || 
    (circuitosAgrupados > 20 ? 0.38 : 1.0);
  
  return corrente / (fatorTemp * fatorAgrup);
}

// ============================================
// DIMENSIONAMENTO DE CABOS
// ============================================

/**
 * Seleciona bitola mínima para a corrente de projeto
 * Considera: ampacidade, seção mínima por tipo, e fatores de correção
 */
export function selecionarBitola(
  corrente: number,
  tipoCircuito: string = 'tomada',
  metodoInstalacao: string = 'B1'
): number {
  if (corrente <= 0) return MINIMUM_SECTIONS[tipoCircuito] || 2.5;
  
  const secaoMinima = MINIMUM_SECTIONS[tipoCircuito] || 2.5;
  
  for (const wire of WIRE_TABLE) {
    const ampacidade = metodoInstalacao === 'C' 
      ? wire.ampacidadePVC_C 
      : wire.ampacidadePVC_B1;
    
    if (ampacidade >= corrente && wire.secao >= secaoMinima) {
      return wire.secao;
    }
  }
  
  // Se nenhuma bitola atende, retorna a maior disponível
  return WIRE_TABLE[WIRE_TABLE.length - 1].secao;
}

/**
 * Verifica se a bitola suporta a corrente
 */
export function verificarBitola(
  secao: number,
  corrente: number,
  metodoInstalacao: string = 'B1'
): { adequada: boolean; ampacidade: number } {
  const wire = WIRE_TABLE.find(w => w.secao === secao);
  if (!wire) return { adequada: false, ampacidade: 0 };
  
  const ampacidade = metodoInstalacao === 'C' 
    ? wire.ampacidadePVC_C 
    : wire.ampacidadePVC_B1;
  
  return {
    adequada: ampacidade >= corrente,
    ampacidade,
  };
}

// ============================================
// QUEDA DE TENSÃO
// ============================================

/**
 * Calcula queda de tensão (%)
 * ΔV% = (K × ρ × L × I) / (S × V) × 100
 * 
 * K = 2 para monofásico (ida e volta)
 * K = √3 para trifásico
 */
export function calcularQuedaTensao(
  corrente: number, // A
  distancia: number, // metros
  secao: number, // mm²
  tensao: number, // V
  fases: FaseType,
  material: ConductorMaterial = 'cobre'
): number {
  if (corrente <= 0 || distancia <= 0 || secao <= 0 || tensao <= 0) return 0;
  
  const rho = RESISTIVITY[material];
  const K = fases === 'trifasico' ? Math.sqrt(3) : 2;
  
  return (K * rho * distancia * corrente) / (secao * tensao) * 100;
}

/**
 * Verifica se a queda de tensão está dentro dos limites NBR 5410
 * Circuito terminal: máx 4%
 * Total (desde o medidor): máx 5% (alimentação pública) ou 7% (geração própria)
 */
export function verificarQuedaTensao(quedaPct: number): {
  dentro: boolean;
  nivel: 'ok' | 'warning' | 'error';
  mensagem: string;
} {
  if (quedaPct <= 2) {
    return { dentro: true, nivel: 'ok', mensagem: 'Queda de tensão adequada' };
  } else if (quedaPct <= 3) {
    return { dentro: true, nivel: 'ok', mensagem: `Queda de tensão: ${quedaPct.toFixed(2)}%` };
  } else if (quedaPct <= 4) {
    return { dentro: true, nivel: 'warning', mensagem: `Queda de tensão próxima do limite: ${quedaPct.toFixed(2)}%` };
  } else {
    return { dentro: false, nivel: 'error', mensagem: `Queda de tensão ACIMA do permitido: ${quedaPct.toFixed(2)}% (máx 4%)` };
  }
}

// ============================================
// DISJUNTOR
// ============================================

/**
 * Seleciona disjuntor comercial
 * Regra: I_b ≤ I_n ≤ I_z (NBR 5410)
 */
export function selecionarDisjuntor(correnteProjeto: number): number {
  if (correnteProjeto <= 0) return 0;
  
  for (const corrente of BREAKER_NOMINAL_CURRENTS) {
    if (corrente >= correnteProjeto) {
      return corrente;
    }
  }
  return BREAKER_NOMINAL_CURRENTS[BREAKER_NOMINAL_CURRENTS.length - 1];
}

/**
 * Verifica compatibilidade disjuntor × cabo
 */
export function verificarDisjuntorCabo(
  disjuntor: number,
  ampacidadeCabo: number
): { compativel: boolean; mensagem: string } {
  if (disjuntor <= 0 || ampacidadeCabo <= 0) {
    return { compativel: false, mensagem: 'Dados insuficientes' };
  }
  
  // I_n ≤ I_z
  if (disjuntor > ampacidadeCabo) {
    return { 
      compativel: false, 
      mensagem: `Disjuntor (${disjuntor}A) ACIMA da ampacidade do cabo (${ampacidadeCabo}A)` 
    };
  }
  
  // I_2 ≤ 1.45 × I_z (corrente convencional de atuação)
  const i2 = disjuntor * 1.45;
  if (i2 > 1.45 * ampacidadeCabo) {
    return { 
      compativel: false, 
      mensagem: `Corrente de atuação (${i2.toFixed(1)}A) incompatível com cabo` 
    };
  }
  
  return { compativel: true, mensagem: 'Coordenação disjuntor/cabo OK' };
}

// ============================================
// POTÊNCIA E DEMANDA
// ============================================

/**
 * Calcula potência aparente
 * S = P / FP
 */
export function calcularPotenciaAparente(potencia: number, fatorPotencia: number): number {
  if (fatorPotencia <= 0) return 0;
  return potencia / fatorPotencia;
}

/**
 * Calcula fator de demanda (simplificado NBR 5410)
 * Para circuitos residenciais:
 * - Até 1kW: FD = 1.0
 * - 1kW a 2kW: FD = 0.86
 * - 2kW a 3kW: FD = 0.78
 * - 3kW a 4kW: FD = 0.72
 * - 4kW a 5kW: FD = 0.68
 * - 5kW a 6kW: FD = 0.64
 * - 6kW a 7kW: FD = 0.62
 * - 7kW a 8kW: FD = 0.60
 * - 8kW a 9kW: FD = 0.58
 * - 9kW a 10kW: FD = 0.56
 * - > 10kW: FD = 0.52
 */
export function calcularFatorDemanda(potenciaTotal: number): number {
  const potKw = potenciaTotal / 1000;
  if (potKw <= 1) return 1.0;
  if (potKw <= 2) return 0.86;
  if (potKw <= 3) return 0.78;
  if (potKw <= 4) return 0.72;
  if (potKw <= 5) return 0.68;
  if (potKw <= 6) return 0.64;
  if (potKw <= 7) return 0.62;
  if (potKw <= 8) return 0.60;
  if (potKw <= 9) return 0.58;
  if (potKw <= 10) return 0.56;
  return 0.52;
}

/**
 * Calcula consumo mensal estimado
 * kWh = (Potência em kW × horas/dia × dias/mês) × fator de demanda
 */
export function calcularConsumoMensal(
  potenciaTotal: number, // W
  horasDia: number = 8,
  diasMes: number = 30,
  fatorDemanda: number = 1
): number {
  return (potenciaTotal / 1000) * horasDia * diasMes * fatorDemanda;
}

/**
 * Calcula carga total instalada
 */
export function calcularCargaInstalada(circuitos: Array<{ potencia: number; quantidade: number }>): number {
  return circuitos.reduce((total, c) => total + (c.potencia * c.quantidade), 0);
}

/**
 * Calcula potência total demandada
 */
export function calcularPotenciaDemandada(potenciaInstalada: number): number {
  const fd = calcularFatorDemanda(potenciaInstalada);
  return potenciaInstalada * fd;
}
