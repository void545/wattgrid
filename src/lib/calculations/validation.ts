// Sistema de validação técnica - WattGrid
// Validações baseadas na NBR 5410

import { Circuit, ValidationResult, ValidationLevel } from '../types/circuit';
import { verificarBitola, verificarQuedaTensao, verificarDisjuntorCabo } from './electrical';
import { WIRE_TABLE, MINIMUM_SECTIONS } from '../data/wireTable';

/**
 * Executa todas as validações em um circuito
 * Retorna array de resultados com semáforo (ok/warning/error)
 */
export function validarCircuito(circuit: Circuit): ValidationResult[] {
  const results: ValidationResult[] = [];
  
  // Pular validação se não tiver dados mínimos
  if (!circuit.potencia || !circuit.tensao) return results;
  
  // 1. Validar valores de entrada
  results.push(...validarEntradas(circuit));
  
  // 2. Validar bitola do cabo
  results.push(...validarBitolaCircuito(circuit));
  
  // 3. Validar queda de tensão
  results.push(...validarQuedaTensaoCircuito(circuit));
  
  // 4. Validar disjuntor
  results.push(...validarDisjuntorCircuito(circuit));
  
  // 5. Validar fator de potência
  results.push(...validarFatorPotencia(circuit));
  
  // 6. Validar sobrecarga
  results.push(...validarSobrecarga(circuit));
  
  return results;
}

/**
 * Determina o status geral do circuito (pior validação)
 */
export function determinarStatus(validations: ValidationResult[]): ValidationLevel {
  if (validations.some(v => v.level === 'error')) return 'error';
  if (validations.some(v => v.level === 'warning')) return 'warning';
  return 'ok';
}

// ============================================
// VALIDAÇÕES INDIVIDUAIS
// ============================================

function validarEntradas(circuit: Circuit): ValidationResult[] {
  const results: ValidationResult[] = [];
  
  // Tensão válida
  if (circuit.tensao < 100 || circuit.tensao > 480) {
    results.push({
      level: 'error',
      message: `Tensão inválida: ${circuit.tensao}V (deve ser entre 100V e 480V)`,
      field: 'tensao',
      code: 'TENSAO_INVALIDA',
    });
  }
  
  // Potência excessiva para circuito individual
  if (circuit.potencia > 50000) {
    results.push({
      level: 'error',
      message: `Potência muito alta para circuito individual: ${circuit.potencia}W`,
      field: 'potencia',
      code: 'POTENCIA_EXCESSIVA',
    });
  }
  
  // Fator de potência muito baixo
  if (circuit.fatorPotencia > 0 && circuit.fatorPotencia < 0.5) {
    results.push({
      level: 'error',
      message: 'Fator de potência impossível (< 0.5)',
      field: 'fatorPotencia',
      code: 'FP_IMPOSSIVEL',
    });
  }
  
  // Distância excessiva
  if (circuit.distancia > 200) {
    results.push({
      level: 'warning',
      message: `Distância muito grande: ${circuit.distancia}m. Verificar queda de tensão.`,
      field: 'distancia',
      code: 'DISTANCIA_GRANDE',
    });
  }
  
  return results;
}

function validarBitolaCircuito(circuit: Circuit): ValidationResult[] {
  const results: ValidationResult[] = [];
  
  if (circuit.bitola <= 0 || circuit.corrente <= 0) return results;
  
  // Verificar ampacidade
  const { adequada, ampacidade } = verificarBitola(circuit.bitola, circuit.corrente);
  
  if (!adequada) {
    results.push({
      level: 'error',
      message: `Bitola insuficiente: ${circuit.bitola}mm² suporta ${ampacidade}A, mas corrente é ${circuit.corrente.toFixed(1)}A`,
      field: 'bitola',
      code: 'BITOLA_INSUFICIENTE',
    });
  }
  
  // Verificar seção mínima
  const secaoMinima = MINIMUM_SECTIONS[circuit.tipo] || 2.5;
  if (circuit.bitola < secaoMinima) {
    results.push({
      level: 'error',
      message: `Seção mínima para ${circuit.tipo}: ${secaoMinima}mm² (atual: ${circuit.bitola}mm²)`,
      field: 'bitola',
      code: 'SECAO_MINIMA',
    });
  }
  
  // Verificar se a bitola está sobredimensionada (warning)
  if (adequada && ampacidade > circuit.corrente * 3 && circuit.bitola > secaoMinima) {
    results.push({
      level: 'warning',
      message: `Cabo possivelmente sobredimensionado: ${circuit.bitola}mm² (${ampacidade}A) para ${circuit.corrente.toFixed(1)}A`,
      field: 'bitola',
      code: 'BITOLA_SOBREDIMENSIONADA',
    });
  }
  
  return results;
}

function validarQuedaTensaoCircuito(circuit: Circuit): ValidationResult[] {
  const results: ValidationResult[] = [];
  
  if (circuit.quedaTensao <= 0) return results;
  
  const resultado = verificarQuedaTensao(circuit.quedaTensao);
  
  if (resultado.nivel !== 'ok') {
    results.push({
      level: resultado.nivel,
      message: resultado.mensagem,
      field: 'quedaTensao',
      code: resultado.nivel === 'error' ? 'QUEDA_TENSAO_ALTA' : 'QUEDA_TENSAO_ATENCAO',
    });
  }
  
  return results;
}

function validarDisjuntorCircuito(circuit: Circuit): ValidationResult[] {
  const results: ValidationResult[] = [];
  
  if (circuit.disjuntor <= 0 || circuit.corrente <= 0) return results;
  
  // I_b ≤ I_n (corrente de projeto ≤ corrente nominal do disjuntor)
  if (circuit.corrente > circuit.disjuntor) {
    results.push({
      level: 'error',
      message: `Disjuntor subdimensionado: ${circuit.disjuntor}A para corrente de ${circuit.corrente.toFixed(1)}A`,
      field: 'disjuntor',
      code: 'DISJUNTOR_SUBDIMENSIONADO',
    });
  }
  
  // Verificar compatibilidade disjuntor × cabo
  if (circuit.bitola > 0) {
    const wire = WIRE_TABLE.find(w => w.secao === circuit.bitola);
    if (wire) {
      const resultado = verificarDisjuntorCabo(circuit.disjuntor, wire.ampacidadePVC_B1);
      if (!resultado.compativel) {
        results.push({
          level: 'error',
          message: resultado.mensagem,
          field: 'disjuntor',
          code: 'DISJUNTOR_INCOMPATIVEL',
        });
      }
    }
  }
  
  return results;
}

function validarFatorPotencia(circuit: Circuit): ValidationResult[] {
  const results: ValidationResult[] = [];
  
  if (circuit.fatorPotencia <= 0) return results;
  
  if (circuit.fatorPotencia < 0.85) {
    results.push({
      level: 'warning',
      message: `Fator de potência baixo: ${circuit.fatorPotencia.toFixed(2)} (recomendado ≥ 0.92)`,
      field: 'fatorPotencia',
      code: 'FP_BAIXO',
    });
  }
  
  if (circuit.fatorPotencia < 0.70) {
    results.push({
      level: 'error',
      message: `Fator de potência muito baixo: ${circuit.fatorPotencia.toFixed(2)} (mínimo 0.70)`,
      field: 'fatorPotencia',
      code: 'FP_MUITO_BAIXO',
    });
  }
  
  return results;
}

function validarSobrecarga(circuit: Circuit): ValidationResult[] {
  const results: ValidationResult[] = [];
  
  if (circuit.bitola <= 0 || circuit.corrente <= 0) return results;
  
  const wire = WIRE_TABLE.find(w => w.secao === circuit.bitola);
  if (!wire) return results;
  
  const ampacidade = wire.ampacidadePVC_B1;
  const utilizacao = (circuit.corrente / ampacidade) * 100;
  
  if (utilizacao > 100) {
    results.push({
      level: 'error',
      message: `SOBRECARGA: Condutor a ${utilizacao.toFixed(0)}% da capacidade. Risco de aquecimento!`,
      field: 'corrente',
      code: 'SOBRECARGA',
    });
  } else if (utilizacao > 80) {
    results.push({
      level: 'warning',
      message: `Condutor a ${utilizacao.toFixed(0)}% da capacidade. Próximo do limite.`,
      field: 'corrente',
      code: 'CARGA_ALTA',
    });
  }
  
  return results;
}

// ============================================
// MENSAGENS DO SISTEMA
// ============================================

export const SYSTEM_MESSAGES = {
  PROJETO_FORA_NORMA: 'Projeto fora da norma NBR 5410',
  POSSIVEL_AQUECIMENTO: 'Possível aquecimento no condutor',
  CORRENTE_ACIMA: 'Corrente acima do suportado pelo cabo',
  AUMENTAR_BITOLA: 'Recomendado aumentar bitola do cabo',
  CIRCUITO_INSEGURO: 'Circuito em condição insegura',
  QUEDA_TENSAO_ALTA: 'Queda de tensão acima do permitido (4%)',
  FP_BAIXO: 'Fator de potência abaixo do recomendado',
  DISJUNTOR_INCOMPATIVEL: 'Disjuntor incompatível com o cabo',
};
