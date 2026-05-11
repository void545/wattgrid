// Tipos para automação industrial - WattGrid

export type IOType = 'digital_input' | 'digital_output' | 'analog_input' | 'analog_output';
export type TagDataType = 'BOOL' | 'INT' | 'REAL' | 'STRING' | 'TIMER' | 'COUNTER';
export type SensorType = 'temperatura' | 'pressao' | 'nivel' | 'vazao' | 'proximidade' | 'fotoeletrico' | 'ultrassonico' | 'indutivo' | 'capacitivo';
export type ActuatorType = 'motor' | 'valvula' | 'cilindro' | 'solenoide' | 'servo' | 'inversor';

export interface IOPoint {
  id: string;
  nome: string;
  tipo: IOType;
  endereco: string;
  descricao: string;
  valor: number | boolean;
  unidade: string;
  rangeMin?: number;
  rangeMax?: number;
  alarme?: boolean;
}

export interface Tag {
  id: string;
  nome: string;
  tipo: TagDataType;
  endereco: string;
  descricao: string;
  valor: string | number | boolean;
  unidade: string;
  grupo: string;
}

export interface Sensor {
  id: string;
  nome: string;
  tipo: SensorType;
  modelo: string;
  range: string;
  unidade: string;
  saidaTipo: IOType;
  endereco: string;
  status: 'ativo' | 'inativo' | 'falha';
  valor: number;
}

export interface Actuator {
  id: string;
  nome: string;
  tipo: ActuatorType;
  modelo: string;
  potencia: number;
  tensao: number;
  comandoTipo: IOType;
  endereco: string;
  status: 'ligado' | 'desligado' | 'falha';
}

export interface PIDConfig {
  id: string;
  nome: string;
  kp: number;
  ki: number;
  kd: number;
  setpoint: number;
  processVariable: number;
  output: number;
  outputMin: number;
  outputMax: number;
  ativo: boolean;
}

export interface TimerConfig {
  id: string;
  nome: string;
  tipo: 'TON' | 'TOF' | 'TP';
  preset: number; // ms
  elapsed: number; // ms
  ativo: boolean;
  done: boolean;
}

export interface AutomationProject {
  ios: IOPoint[];
  tags: Tag[];
  sensores: Sensor[];
  atuadores: Actuator[];
  pids: PIDConfig[];
  timers: TimerConfig[];
}

export function createEmptyAutomation(): AutomationProject {
  return {
    ios: [],
    tags: [],
    sensores: [],
    atuadores: [],
    pids: [],
    timers: [],
  };
}
