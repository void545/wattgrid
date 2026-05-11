// Tabela de capacidade de condução de cabos - NBR 5410
// Valores em Amperes para condutor de cobre, isolação PVC/XLPE

export interface WireSpec {
  secao: number; // mm²
  ampacidadePVC_B1: number; // Método B1 (eletroduto embutido)
  ampacidadePVC_C: number;  // Método C (ao ar livre)
  resistencia: number; // Ω/km a 70°C
  pesoKg: number; // kg/km
  diametroExterno: number; // mm
}

// Tabela de cabos de cobre com isolação PVC - NBR 5410 Tabela 36/37
export const WIRE_TABLE: WireSpec[] = [
  { secao: 1.5,  ampacidadePVC_B1: 15.5, ampacidadePVC_C: 17.5, resistencia: 12.1,  pesoKg: 24,  diametroExterno: 3.4 },
  { secao: 2.5,  ampacidadePVC_B1: 21,   ampacidadePVC_C: 24,   resistencia: 7.41,  pesoKg: 37,  diametroExterno: 4.1 },
  { secao: 4,    ampacidadePVC_B1: 28,   ampacidadePVC_C: 32,   resistencia: 4.61,  pesoKg: 55,  diametroExterno: 4.7 },
  { secao: 6,    ampacidadePVC_B1: 36,   ampacidadePVC_C: 41,   resistencia: 3.08,  pesoKg: 78,  diametroExterno: 5.3 },
  { secao: 10,   ampacidadePVC_B1: 50,   ampacidadePVC_C: 57,   resistencia: 1.83,  pesoKg: 125, diametroExterno: 6.7 },
  { secao: 16,   ampacidadePVC_B1: 68,   ampacidadePVC_C: 76,   resistencia: 1.15,  pesoKg: 192, diametroExterno: 8.0 },
  { secao: 25,   ampacidadePVC_B1: 89,   ampacidadePVC_C: 101,  resistencia: 0.727, pesoKg: 297, diametroExterno: 9.8 },
  { secao: 35,   ampacidadePVC_B1: 110,  ampacidadePVC_C: 125,  resistencia: 0.524, pesoKg: 410, diametroExterno: 11.3 },
  { secao: 50,   ampacidadePVC_B1: 134,  ampacidadePVC_C: 151,  resistencia: 0.387, pesoKg: 570, diametroExterno: 13.0 },
  { secao: 70,   ampacidadePVC_B1: 171,  ampacidadePVC_C: 192,  resistencia: 0.268, pesoKg: 795, diametroExterno: 15.1 },
  { secao: 95,   ampacidadePVC_B1: 207,  ampacidadePVC_C: 232,  resistencia: 0.193, pesoKg: 1080, diametroExterno: 17.4 },
  { secao: 120,  ampacidadePVC_B1: 239,  ampacidadePVC_C: 269,  resistencia: 0.153, pesoKg: 1370, diametroExterno: 19.3 },
  { secao: 150,  ampacidadePVC_B1: 272,  ampacidadePVC_C: 309,  resistencia: 0.124, pesoKg: 1700, diametroExterno: 21.3 },
  { secao: 185,  ampacidadePVC_B1: 310,  ampacidadePVC_C: 353,  resistencia: 0.0991, pesoKg: 2100, diametroExterno: 23.7 },
  { secao: 240,  ampacidadePVC_B1: 364,  ampacidadePVC_C: 415,  resistencia: 0.0754, pesoKg: 2730, diametroExterno: 26.9 },
];

// Seções mínimas por tipo de circuito (NBR 5410)
export const MINIMUM_SECTIONS: Record<string, number> = {
  iluminacao: 1.5,
  tomada: 2.5,
  chuveiro: 4,
  ar_condicionado: 2.5,
  motor: 2.5,
  tomada_especial: 2.5,
  outro: 2.5,
};

// Fatores de correção de temperatura (base 30°C para PVC)
export const TEMP_CORRECTION_FACTORS: Record<number, number> = {
  20: 1.12,
  25: 1.06,
  30: 1.00,
  35: 0.94,
  40: 0.87,
  45: 0.79,
  50: 0.71,
  55: 0.61,
  60: 0.50,
};

// Fatores de agrupamento (NBR 5410 Tabela 42)
export const GROUPING_FACTORS: Record<number, number> = {
  1: 1.00,
  2: 0.80,
  3: 0.70,
  4: 0.65,
  5: 0.60,
  6: 0.57,
  7: 0.54,
  8: 0.52,
  9: 0.50,
  10: 0.48,
  12: 0.45,
  16: 0.41,
  20: 0.38,
};

// Resistividade dos condutores (Ω·mm²/m a 70°C)
export const RESISTIVITY = {
  cobre: 0.01786,
  aluminio: 0.02941,
};

export function getWireBySection(secao: number): WireSpec | undefined {
  return WIRE_TABLE.find(w => w.secao === secao);
}

export function getAmpacity(secao: number, method: string = 'B1'): number {
  const wire = WIRE_TABLE.find(w => w.secao === secao);
  if (!wire) return 0;
  return method === 'C' ? wire.ampacidadePVC_C : wire.ampacidadePVC_B1;
}
