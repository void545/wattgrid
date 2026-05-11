'use client';
import { useState, useEffect } from 'react';
import { FileText, Download, Table, FileSpreadsheet, ClipboardList } from 'lucide-react';
import { getActiveProject } from '@/lib/storage/localStorage';
import type { Project } from '@/lib/types/project';

export default function RelatoriosPage() {
  const [project, setProject] = useState<Project | null>(null);
  const [tab, setTab] = useState<'memorial' | 'materiais' | 'tecnico'>('memorial');
  const [generating, setGenerating] = useState(false);

  useEffect(() => { setProject(getActiveProject()); }, []);

  const exportCSV = () => {
    if (!project) return;
    const header = 'Ambiente,Carga,Tipo,Potência (W),Tensão (V),Fases,FP,Distância (m),Corrente (A),Disjuntor (A),Bitola (mm²),Queda Tensão (%),Status\n';
    const rows = project.circuitos.map(c => `${c.ambiente},${c.carga},${c.tipo},${c.potencia},${c.tensao},${c.fases},${c.fatorPotencia},${c.distancia},${c.corrente.toFixed(2)},${c.disjuntor},${c.bitola},${c.quedaTensao.toFixed(2)},${c.status}`).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${project.nome}_circuitos.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const printReport = () => { window.print(); };

  if (!project) return <div style={{ padding: 40, color: 'var(--text-muted)' }}>Carregando...</div>;

  const potTotal = project.circuitos.reduce((s, c) => s + c.potencia * c.quantidade, 0);
  const errCount = project.circuitos.filter(c => c.status === 'error').length;

  const tabs = [
    { key: 'memorial', label: 'Memorial de Cálculo', icon: FileText },
    { key: 'materiais', label: 'Lista de Materiais', icon: ClipboardList },
    { key: 'tecnico', label: 'Relatório Técnico', icon: Table },
  ] as const;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Gere relatórios técnicos, memoriais de cálculo e listas de materiais.</p>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-primary btn-sm" onClick={exportCSV}><FileSpreadsheet size={14} /> Exportar CSV</button>
          <button className="btn btn-secondary btn-sm" onClick={printReport}><Download size={14} /> Imprimir PDF</button>
        </div>
      </div>

      <div className="tabs">
        {tabs.map(t => <button key={t.key} className={`tab ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}><t.icon size={14} style={{ marginRight: 4 }} />{t.label}</button>)}
      </div>

      {tab === 'memorial' && (
        <div className="card">
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 4 }}>Memorial de Cálculo Elétrico</h3>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 16 }}>Projeto: {project.nome} · Norma: NBR 5410 · Data: {new Date().toLocaleDateString('pt-BR')}</p>
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
            <h4 style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 12 }}>1. Dados Gerais</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 20 }}>
              {[['Projeto', project.nome], ['Potência Total', `${(potTotal / 1000).toFixed(2)} kW`], ['Total de Circuitos', `${project.circuitos.length}`], ['Alertas', `${errCount}`]].map(([l, v]) => (
                <div key={l} style={{ padding: '6px 12px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius)', fontSize: '0.8rem', display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>{l}</span>
                  <span className="mono" style={{ fontWeight: 600 }}>{v}</span>
                </div>
              ))}
            </div>

            <h4 style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 12 }}>2. Dimensionamento por Circuito</h4>
            {project.circuitos.map((c, i) => (
              <div key={c.id} style={{ marginBottom: 12, padding: 12, background: 'var(--bg-secondary)', borderRadius: 'var(--radius)', borderLeft: `3px solid ${c.status === 'error' ? 'var(--accent-red)' : c.status === 'warning' ? 'var(--accent-yellow)' : 'var(--accent-green)'}` }}>
                <div style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: 6 }}>Circuito {i + 1}: {c.ambiente} — {c.carga}</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 4, fontSize: '0.75rem' }}>
                  <span>P = {c.potencia}W</span>
                  <span>V = {c.tensao}V</span>
                  <span>FP = {c.fatorPotencia}</span>
                  <span className="text-cyan">I = {c.corrente.toFixed(2)}A</span>
                  <span className="text-cyan">Disj = {c.disjuntor}A</span>
                  <span className="text-cyan">Cabo = {c.bitola}mm²</span>
                  <span style={{ color: c.quedaTensao > 4 ? 'var(--accent-red)' : 'var(--accent-green)' }}>ΔV = {c.quedaTensao.toFixed(2)}%</span>
                  <span>L = {c.distancia}m</span>
                  <span>Tipo: {c.fases}</span>
                </div>
                {c.validations.filter(v => v.level !== 'ok').length > 0 && (
                  <div style={{ marginTop: 6, fontSize: '0.7rem', color: 'var(--accent-red)' }}>
                    {c.validations.filter(v => v.level !== 'ok').map(v => v.message).join(' | ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'materiais' && (
        <div className="card">
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 16 }}>Lista de Materiais</h3>
          <table className="data-table">
            <thead>
              <tr><th>#</th><th>Material</th><th>Especificação</th><th>Qtd</th><th>Unidade</th></tr>
            </thead>
            <tbody>
              {project.circuitos.map((c, i) => (
                <>
                  <tr key={`${c.id}-cabo`}>
                    <td className="mono text-muted">{i * 3 + 1}</td>
                    <td>Cabo flexível</td>
                    <td className="mono">{c.bitola}mm² — {c.fases === 'trifasico' ? '4' : '2'} vias</td>
                    <td className="mono">{(c.distancia * (c.fases === 'trifasico' ? 4 : 2) * 1.1).toFixed(0)}</td>
                    <td>metros</td>
                  </tr>
                  <tr key={`${c.id}-disj`}>
                    <td className="mono text-muted">{i * 3 + 2}</td>
                    <td>Disjuntor</td>
                    <td className="mono">{c.disjuntor}A — Curva C — {c.fases === 'trifasico' ? '3P' : c.fases === 'bifasico' ? '2P' : '1P'}</td>
                    <td className="mono">1</td>
                    <td>peça</td>
                  </tr>
                  <tr key={`${c.id}-desc`}>
                    <td className="mono text-muted">{i * 3 + 3}</td>
                    <td>Eletroduto</td>
                    <td className="mono">PVC 3/4&quot; — {c.ambiente}</td>
                    <td className="mono">{c.distancia}</td>
                    <td>metros</td>
                  </tr>
                </>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'tecnico' && (
        <div className="card">
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 16 }}>Relatório Técnico</h3>
          <table className="data-table">
            <thead>
              <tr><th>#</th><th>Ambiente</th><th>Carga</th><th>P (W)</th><th>V</th><th>I (A)</th><th>Disj.</th><th>Cabo</th><th>ΔV%</th><th>Status</th></tr>
            </thead>
            <tbody>
              {project.circuitos.map((c, i) => (
                <tr key={c.id}>
                  <td className="mono text-muted">{i + 1}</td>
                  <td>{c.ambiente}</td>
                  <td>{c.carga}</td>
                  <td className="mono">{c.potencia}</td>
                  <td className="mono">{c.tensao}</td>
                  <td className="mono text-cyan">{c.corrente.toFixed(2)}</td>
                  <td className="mono">{c.disjuntor}A</td>
                  <td className="mono">{c.bitola}mm²</td>
                  <td className="mono" style={{ color: c.quedaTensao > 4 ? 'var(--accent-red)' : 'var(--accent-green)' }}>{c.quedaTensao.toFixed(2)}</td>
                  <td><span className={`status-badge status-${c.status}`}>{c.status === 'ok' ? 'OK' : c.status === 'warning' ? 'ATENÇÃO' : 'ERRO'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
