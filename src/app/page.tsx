'use client';
import { useState, useEffect, useCallback } from 'react';
import { Zap, Activity, Gauge, TrendingUp, AlertTriangle, CircuitBoard, BarChart3, PieChart } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RPieChart, Pie, Cell, LineChart, Line, Area, AreaChart } from 'recharts';
import { calcularCorrente, selecionarBitola, selecionarDisjuntor, calcularQuedaTensao, calcularFatorDemanda, calcularConsumoMensal } from '@/lib/calculations/electrical';
import { validarCircuito, determinarStatus } from '@/lib/calculations/validation';
import { getActiveProject, saveProject, createDefaultProject, getProjects, saveProjects, setActiveProjectId } from '@/lib/storage/localStorage';
import type { Project } from '@/lib/types/project';
import type { Circuit } from '@/lib/types/circuit';

function recalculateCircuit(c: Circuit): Circuit {
  if (!c.potencia || !c.tensao) return c;
  const corrente = calcularCorrente(c.potencia, c.tensao, c.fatorPotencia, c.fases);
  const bitola = selecionarBitola(corrente, c.tipo);
  const disjuntor = selecionarDisjuntor(corrente);
  const quedaTensao = calcularQuedaTensao(corrente, c.distancia, bitola, c.tensao, c.fases);
  const potenciaAparente = c.fatorPotencia > 0 ? c.potencia / c.fatorPotencia : 0;
  const updated = { ...c, corrente, bitola, disjuntor, quedaTensao, potenciaAparente, correnteCorrigida: corrente };
  const validations = validarCircuito(updated);
  return { ...updated, validations, status: determinarStatus(validations) };
}

function recalcProject(project: Project): Project {
  const circuitos = project.circuitos.map(recalculateCircuit);
  const potenciaTotal = circuitos.reduce((s, c) => s + c.potencia * c.quantidade, 0);
  const cargaTotal = circuitos.reduce((s, c) => s + (c.potenciaAparente || 0) * c.quantidade, 0);
  const fatorDemanda = calcularFatorDemanda(potenciaTotal);
  const consumoEstimado = calcularConsumoMensal(potenciaTotal, 8, 30, fatorDemanda);
  const alertasAtivos = circuitos.reduce((s, c) => s + c.validations.filter(v => v.level !== 'ok').length, 0);
  return { ...project, circuitos, potenciaTotal, cargaTotal, fatorDemanda, consumoEstimado, totalCircuitos: circuitos.length, alertasAtivos };
}

const COLORS = ['#3b82f6','#10b981','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#ec4899','#f97316'];

export default function DashboardPage() {
  const [project, setProject] = useState<Project | null>(null);

  useEffect(() => {
    let p = getActiveProject();
    if (!p) {
      p = createDefaultProject();
      saveProjects([p]);
      setActiveProjectId(p.id);
    }
    setProject(recalcProject(p));
  }, []);

  if (!project) return <div style={{ padding: 40, color: 'var(--text-muted)' }}>Carregando...</div>;

  const potByEnv: Record<string, number> = {};
  const loadByType: Record<string, number> = {};
  project.circuitos.forEach(c => {
    potByEnv[c.ambiente || 'Sem nome'] = (potByEnv[c.ambiente || 'Sem nome'] || 0) + c.potencia;
    const t = c.tipo || 'outro';
    loadByType[t] = (loadByType[t] || 0) + c.potencia;
  });
  const barData = Object.entries(potByEnv).map(([name, value]) => ({ name, potencia: value }));
  const pieData = Object.entries(loadByType).map(([name, value]) => ({ name, value }));
  const consumoData = [
    { mes: 'Jan', consumo: project.consumoEstimado * 0.85 },
    { mes: 'Fev', consumo: project.consumoEstimado * 0.9 },
    { mes: 'Mar', consumo: project.consumoEstimado * 0.95 },
    { mes: 'Abr', consumo: project.consumoEstimado },
    { mes: 'Mai', consumo: project.consumoEstimado * 1.05 },
    { mes: 'Jun', consumo: project.consumoEstimado * 1.1 },
  ];

  const allAlerts = project.circuitos.flatMap(c =>
    c.validations.filter(v => v.level !== 'ok').map(v => ({ ...v, ambiente: c.ambiente, carga: c.carga }))
  );

  const cards = [
    { label: 'Potência Total', value: `${(project.potenciaTotal / 1000).toFixed(1)} kW`, icon: Zap, color: '#3b82f6', bg: 'rgba(59,130,246,0.12)' },
    { label: 'Carga Total', value: `${(project.cargaTotal / 1000).toFixed(1)} kVA`, icon: Activity, color: '#8b5cf6', bg: 'rgba(139,92,246,0.12)' },
    { label: 'Fator de Demanda', value: `${(project.fatorDemanda * 100).toFixed(0)}%`, icon: Gauge, color: '#10b981', bg: 'rgba(16,185,129,0.12)' },
    { label: 'Consumo Estimado', value: `${project.consumoEstimado.toFixed(0)} kWh`, icon: TrendingUp, color: '#06b6d4', bg: 'rgba(6,182,212,0.12)' },
    { label: 'Alertas Ativos', value: project.alertasAtivos.toString(), icon: AlertTriangle, color: project.alertasAtivos > 0 ? '#ef4444' : '#10b981', bg: project.alertasAtivos > 0 ? 'rgba(239,68,68,0.12)' : 'rgba(16,185,129,0.12)' },
    { label: 'Circuitos', value: project.totalCircuitos.toString(), icon: CircuitBoard, color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
  ];

  return (
    <div>
      <div style={{ marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{project.nome}</h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>{project.descricao || 'Painel de controle do projeto'}</p>
        </div>
        <div className="status-badge status-ok"><span className="status-dot"></span>Sistema Operacional</div>
      </div>

      <div className="dashboard-grid">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="card">
              <div className="card-header">
                <span className="card-title">{card.label}</span>
                <div className="card-icon" style={{ background: card.bg, color: card.color }}><Icon size={20} /></div>
              </div>
              <div className="card-value">{card.value}</div>
            </div>
          );
        })}
      </div>

      <div className="charts-grid">
        <div className="card">
          <div className="card-header">
            <span className="section-title" style={{ margin: 0 }}><BarChart3 size={16} /> Potência por Ambiente</span>
          </div>
          <div style={{ height: 250 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="potencia" fill="#3b82f6" radius={[4,4,0,0]} name="Potência (W)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="section-title" style={{ margin: 0 }}><PieChart size={16} /> Distribuição por Tipo</span>
          </div>
          <div style={{ height: 250 }}>
            <ResponsiveContainer width="100%" height="100%">
              <RPieChart>
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={((props: any) => `${props.name || ''} ${((props.percent ?? 0) * 100).toFixed(0)}%`) as any} labelLine={false} style={{ fontSize: 10 }}>
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
              </RPieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="card">
          <div className="card-header">
            <span className="section-title" style={{ margin: 0 }}><TrendingUp size={16} /> Consumo Estimado</span>
          </div>
          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={consumoData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="mes" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                <Area type="monotone" dataKey="consumo" stroke="#06b6d4" fill="rgba(6,182,212,0.15)" name="kWh/mês" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="section-title" style={{ margin: 0 }}><AlertTriangle size={16} /> Alertas Técnicos</span>
            {allAlerts.length > 0 && <span className="status-badge status-error">{allAlerts.length}</span>}
          </div>
          <div style={{ maxHeight: 200, overflowY: 'auto' }}>
            {allAlerts.length === 0 ? (
              <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)' }}>
                <span className="led led-on" style={{ marginRight: 8 }}></span>
                Nenhum alerta — todos os circuitos dentro da norma
              </div>
            ) : (
              allAlerts.map((alert, i) => (
                <div key={i} className={`alert-item alert-${alert.level}`}>
                  <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.75rem' }}>{alert.ambiente} — {alert.carga}</div>
                    <div style={{ fontSize: '0.75rem', opacity: 0.85, marginTop: 1 }}>{alert.message}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
