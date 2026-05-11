// Tipos para projetos - WattGrid

import { Circuit, CircuitDefaults, DEFAULT_CIRCUIT_VALUES } from './circuit';

export interface Project {
  id: string;
  nome: string;
  descricao: string;
  cliente: string;
  responsavel: string;
  local: string;
  dataCriacao: string;
  dataModificacao: string;
  circuitos: Circuit[];
  configuracoes: CircuitDefaults;
  
  // Resumo calculado
  potenciaTotal: number; // W
  cargaTotal: number; // VA
  fatorDemanda: number; // %
  consumoEstimado: number; // kWh/mês
  totalCircuitos: number;
  alertasAtivos: number;
}

export function createEmptyProject(id: string): Project {
  return {
    id,
    nome: 'Novo Projeto',
    descricao: '',
    cliente: '',
    responsavel: '',
    local: '',
    dataCriacao: new Date().toISOString(),
    dataModificacao: new Date().toISOString(),
    circuitos: [],
    configuracoes: { ...DEFAULT_CIRCUIT_VALUES },
    potenciaTotal: 0,
    cargaTotal: 0,
    fatorDemanda: 1,
    consumoEstimado: 0,
    totalCircuitos: 0,
    alertasAtivos: 0,
  };
}
