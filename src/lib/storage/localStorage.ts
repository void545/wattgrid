// Sistema de persistência local - WattGrid
// Usa localStorage para salvar projetos, circuitos e configurações

import { Project, createEmptyProject } from '../types/project';
import { v4 as uuidv4 } from 'uuid';

const STORAGE_KEYS = {
  PROJECTS: 'wattgrid_projects',
  ACTIVE_PROJECT: 'wattgrid_active_project',
  SETTINGS: 'wattgrid_settings',
  HISTORY: 'wattgrid_history',
  AUTOMATION: 'wattgrid_automation',
};

// ============================================
// PROJETOS
// ============================================

export function getProjects(): Project[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(STORAGE_KEYS.PROJECTS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveProjects(projects: Project[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects));
}

export function getActiveProjectId(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(STORAGE_KEYS.ACTIVE_PROJECT);
}

export function setActiveProjectId(id: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.ACTIVE_PROJECT, id);
}

export function getActiveProject(): Project | null {
  const projects = getProjects();
  const activeId = getActiveProjectId();
  if (!activeId) {
    // Se não tem projeto ativo, cria um
    if (projects.length === 0) {
      const newProject = createDefaultProject();
      saveProjects([newProject]);
      setActiveProjectId(newProject.id);
      return newProject;
    }
    setActiveProjectId(projects[0].id);
    return projects[0];
  }
  return projects.find(p => p.id === activeId) || projects[0] || null;
}

export function saveProject(project: Project): void {
  const projects = getProjects();
  const index = projects.findIndex(p => p.id === project.id);
  if (index >= 0) {
    projects[index] = { ...project, dataModificacao: new Date().toISOString() };
  } else {
    projects.push(project);
  }
  saveProjects(projects);
}

export function deleteProject(id: string): void {
  const projects = getProjects().filter(p => p.id !== id);
  saveProjects(projects);
  if (getActiveProjectId() === id) {
    if (projects.length > 0) {
      setActiveProjectId(projects[0].id);
    } else {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_PROJECT);
    }
  }
}

export function createDefaultProject(): Project {
  const id = uuidv4();
  const project = createEmptyProject(id);
  project.nome = 'Projeto Residencial';
  project.descricao = 'Projeto elétrico residencial padrão';
  project.circuitos = getDefaultCircuits();
  return project;
}

function getDefaultCircuits() {
  const { createEmptyCircuit } = require('../types/circuit');
  const circuits = [
    { ...createEmptyCircuit(uuidv4()), ambiente: 'Sala', carga: 'Iluminação', tipo: 'iluminacao', potencia: 200, tensao: 127, fases: 'monofasico' as const, fatorPotencia: 0.92, distancia: 15, quantidade: 1 },
    { ...createEmptyCircuit(uuidv4()), ambiente: 'Sala', carga: 'Tomadas', tipo: 'tomada', potencia: 600, tensao: 127, fases: 'monofasico' as const, fatorPotencia: 0.95, distancia: 18, quantidade: 1 },
    { ...createEmptyCircuit(uuidv4()), ambiente: 'Cozinha', carga: 'Iluminação', tipo: 'iluminacao', potencia: 150, tensao: 127, fases: 'monofasico' as const, fatorPotencia: 0.92, distancia: 12, quantidade: 1 },
    { ...createEmptyCircuit(uuidv4()), ambiente: 'Cozinha', carga: 'Tomadas', tipo: 'tomada', potencia: 1200, tensao: 127, fases: 'monofasico' as const, fatorPotencia: 0.95, distancia: 14, quantidade: 1 },
    { ...createEmptyCircuit(uuidv4()), ambiente: 'Banheiro', carga: 'Chuveiro', tipo: 'chuveiro', potencia: 5500, tensao: 220, fases: 'monofasico' as const, fatorPotencia: 1.0, distancia: 10, quantidade: 1 },
    { ...createEmptyCircuit(uuidv4()), ambiente: 'Quarto 1', carga: 'Ar Condicionado', tipo: 'ar_condicionado', potencia: 1400, tensao: 220, fases: 'monofasico' as const, fatorPotencia: 0.85, distancia: 20, quantidade: 1 },
    { ...createEmptyCircuit(uuidv4()), ambiente: 'Quarto 1', carga: 'Tomadas', tipo: 'tomada', potencia: 600, tensao: 127, fases: 'monofasico' as const, fatorPotencia: 0.95, distancia: 22, quantidade: 1 },
    { ...createEmptyCircuit(uuidv4()), ambiente: 'Quarto 2', carga: 'Iluminação + Tomadas', tipo: 'tomada', potencia: 800, tensao: 127, fases: 'monofasico' as const, fatorPotencia: 0.92, distancia: 25, quantidade: 1 },
  ];
  return circuits;
}

// ============================================
// HISTÓRICO
// ============================================

interface HistoryEntry {
  timestamp: string;
  projectId: string;
  action: string;
  data: string;
}

export function addToHistory(projectId: string, action: string, data: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    const history: HistoryEntry[] = JSON.parse(
      localStorage.getItem(STORAGE_KEYS.HISTORY) || '[]'
    );
    history.push({
      timestamp: new Date().toISOString(),
      projectId,
      action,
      data: JSON.stringify(data),
    });
    // Manter apenas últimas 50 entradas
    if (history.length > 50) {
      history.splice(0, history.length - 50);
    }
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
  } catch {
    // Silently fail
  }
}

// ============================================
// CONFIGURAÇÕES
// ============================================

export interface AppSettings {
  tensaoPadrao: number;
  frequencia: number;
  materialCondutor: 'cobre' | 'aluminio';
  temperaturaAmbiente: number;
  metodoInstalacao: string;
  horasUsoDia: number;
  diasMes: number;
}

export const DEFAULT_SETTINGS: AppSettings = {
  tensaoPadrao: 220,
  frequencia: 60,
  materialCondutor: 'cobre',
  temperaturaAmbiente: 30,
  metodoInstalacao: 'B1',
  horasUsoDia: 8,
  diasMes: 30,
};

export function getSettings(): AppSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
}
