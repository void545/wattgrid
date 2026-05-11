'use client';
import { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Download, AlertTriangle, CheckCircle, AlertCircle, Save } from 'lucide-react';
import { calcularCorrente, selecionarBitola, selecionarDisjuntor, calcularQuedaTensao, calcularFatorDemanda, calcularConsumoMensal, calcularPotenciaAparente } from '@/lib/calculations/electrical';
import { validarCircuito, determinarStatus } from '@/lib/calculations/validation';
import { getActiveProject, saveProject, createDefaultProject, getProjects, saveProjects, setActiveProjectId } from '@/lib/storage/localStorage';
import { createEmptyCircuit, type Circuit, type CircuitType, type FaseType } from '@/lib/types/circuit';
import type { Project } from '@/lib/types/project';
import { v4 as uuidv4 } from 'uuid';
import { WIRE_TABLE } from '@/lib/data/wireTable';
import { BREAKER_NOMINAL_CURRENTS } from '@/lib/data/breakerTable';

function recalc(c: Circuit): Circuit {
  if (!c.potencia || !c.tensao) return { ...c, corrente: 0, bitola: 0, disjuntor: 0, quedaTensao: 0, potenciaAparente: 0, validations: [], status: 'ok' };
  const corrente = calcularCorrente(c.potencia, c.tensao, c.fatorPotencia || 0.92, c.fases);
  const bitola = selecionarBitola(corrente, c.tipo);
  const disjuntor = selecionarDisjuntor(corrente);
  const quedaTensao = calcularQuedaTensao(corrente, c.distancia || 10, bitola, c.tensao, c.fases);
  const potenciaAparente = calcularPotenciaAparente(c.potencia, c.fatorPotencia || 0.92);
  const updated = { ...c, corrente, bitola, disjuntor, quedaTensao, potenciaAparente, correnteCorrigida: corrente };
  const validations = validarCircuito(updated);
  return { ...updated, validations, status: determinarStatus(validations) };
}

const tipoLabels: Record<string, string> = { iluminacao: 'Iluminação', tomada: 'Tomada', chuveiro: 'Chuveiro', ar_condicionado: 'Ar Cond.', motor: 'Motor', tomada_especial: 'Tom. Esp.', outro: 'Outro' };
const faseLabels: Record<string, string> = { monofasico: 'Mono (F+N)', bifasico: 'Bi (F+F+N)', trifasico: 'Tri (3F+N)' };

function StatusIcon({ status }: { status: string }) {
  if (status === 'error') return <AlertCircle size={14} style={{ color: 'var(--accent-red)' }} />;
  if (status === 'warning') return <AlertTriangle size={14} style={{ color: 'var(--accent-yellow)' }} />;
  return <CheckCircle size={14} style={{ color: 'var(--accent-green)' }} />;
}

export default function ProjetosPage() {
  const [project, setProject] = useState<Project | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let p = getActiveProject();
    if (!p) { p = createDefaultProject(); saveProjects([p]); setActiveProjectId(p.id); }
    const recalculated = { ...p, circuitos: p.circuitos.map(recalc) };
    setProject(recalculated);
  }, []);

  const save = useCallback((proj: Project) => {
    const potenciaTotal = proj.circuitos.reduce((s, c) => s + c.potencia * c.quantidade, 0);
    const cargaTotal = proj.circuitos.reduce((s, c) => s + (c.potenciaAparente || 0) * c.quantidade, 0);
    const fd = calcularFatorDemanda(potenciaTotal);
    const updated = { ...proj, potenciaTotal, cargaTotal, fatorDemanda: fd, consumoEstimado: calcularConsumoMensal(potenciaTotal, 8, 30, fd), totalCircuitos: proj.circuitos.length, alertasAtivos: proj.circuitos.reduce((s, c) => s + c.validations.filter(v => v.level !== 'ok').length, 0) };
    saveProject(updated);
    setSaving(true);
    setTimeout(() => setSaving(false), 1000);
    return updated;
  }, []);

  const updateCircuit = (id: string, field: string, value: unknown) => {
    if (!project) return;
    const circuitos = project.circuitos.map(c => {
      if (c.id !== id) return c;
      const updated = { ...c, [field]: value };
      return recalc(updated);
    });
    const np = save({ ...project, circuitos });
    setProject(np);
  };

  const addCircuit = () => {
    if (!project) return;
    const c = recalc(createEmptyCircuit(uuidv4()));
    const np = save({ ...project, circuitos: [...project.circuitos, c] });
    setProject(np);
  };

  const removeCircuit = (id: string) => {
    if (!project) return;
    const np = save({ ...project, circuitos: project.circuitos.filter(c => c.id !== id) });
    setProject(np);
  };

  if (!project) return <div style={{ padding: 40, color: 'var(--text-muted)' }}>Carregando...</div>;

  const potTotal = project.circuitos.reduce((s, c) => s + c.potencia * c.quantidade, 0);
  const errCount = project.circuitos.filter(c => c.status === 'error').length;
  const warnCount = project.circuitos.filter(c => c.status === 'warning').length;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Quadro de Distribuição</h3>
          <div className="status-badge status-ok"><span className="status-dot"></span>{(potTotal / 1000).toFixed(1)} kW instalados</div>
          {errCount > 0 && <div className="status-badge status-error">{errCount} erro(s)</div>}
          {warnCount > 0 && <div className="status-badge status-warning">{warnCount} alerta(s)</div>}
          {saving && <span style={{ fontSize: '0.75rem', color: 'var(--accent-green)' }}>✓ Salvo</span>}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-primary btn-sm" onClick={addCircuit}><Plus size={14} /> Adicionar Circuito</button>
        </div>
      </div>

      <div className="table-container" style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: 30 }}>#</th>
              <th>Ambiente</th>
              <th>Carga</th>
              <th>Tipo</th>
              <th>Pot. (W)</th>
              <th>Tensão (V)</th>
              <th>Fases</th>
              <th>FP</th>
              <th>Dist. (m)</th>
              <th>Qtd</th>
              <th style={{ color: 'var(--accent-cyan)' }}>I (A)</th>
              <th style={{ color: 'var(--accent-cyan)' }}>Disj. (A)</th>
              <th style={{ color: 'var(--accent-cyan)' }}>Bitola (mm²)</th>
              <th style={{ color: 'var(--accent-cyan)' }}>ΔV (%)</th>
              <th>Status</th>
              <th style={{ width: 40 }}></th>
            </tr>
          </thead>
          <tbody>
            {project.circuitos.map((c, i) => {
              const rowBg = c.status === 'error' ? 'rgba(239,68,68,0.04)' : c.status === 'warning' ? 'rgba(245,158,11,0.03)' : undefined;
              return (
                <tr key={c.id} style={{ background: rowBg }}>
                  <td style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>{i + 1}</td>
                  <td className="editable"><input className="cell-input" value={c.ambiente} onChange={e => updateCircuit(c.id, 'ambiente', e.target.value)} placeholder="Ex: Sala" /></td>
                  <td className="editable"><input className="cell-input" value={c.carga} onChange={e => updateCircuit(c.id, 'carga', e.target.value)} placeholder="Ex: Iluminação" /></td>
                  <td>
                    <select className="cell-input" value={c.tipo} onChange={e => updateCircuit(c.id, 'tipo', e.target.value)} style={{ cursor: 'pointer' }}>
                      {Object.entries(tipoLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  </td>
                  <td className="editable"><input className="cell-input" type="number" value={c.potencia || ''} onChange={e => updateCircuit(c.id, 'potencia', Number(e.target.value))} min={0} max={100000} /></td>
                  <td className="editable">
                    <select className="cell-input" value={c.tensao} onChange={e => updateCircuit(c.id, 'tensao', Number(e.target.value))} style={{ cursor: 'pointer' }}>
                      <option value={127}>127</option><option value={220}>220</option><option value={380}>380</option><option value={440}>440</option>
                    </select>
                  </td>
                  <td>
                    <select className="cell-input" value={c.fases} onChange={e => updateCircuit(c.id, 'fases', e.target.value)} style={{ cursor: 'pointer', fontSize: '0.7rem' }}>
                      {Object.entries(faseLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  </td>
                  <td className="editable"><input className="cell-input" type="number" value={c.fatorPotencia || ''} onChange={e => updateCircuit(c.id, 'fatorPotencia', Number(e.target.value))} step={0.01} min={0.5} max={1} /></td>
                  <td className="editable"><input className="cell-input" type="number" value={c.distancia || ''} onChange={e => updateCircuit(c.id, 'distancia', Number(e.target.value))} min={1} max={500} /></td>
                  <td className="editable"><input className="cell-input" type="number" value={c.quantidade || ''} onChange={e => updateCircuit(c.id, 'quantidade', Math.max(1, Number(e.target.value)))} min={1} max={20} /></td>
                  <td className="cell-computed">{c.corrente > 0 ? c.corrente.toFixed(2) : '—'}</td>
                  <td className="cell-computed">{c.disjuntor > 0 ? c.disjuntor : '—'}</td>
                  <td className="cell-computed">{c.bitola > 0 ? c.bitola : '—'}</td>
                  <td className="cell-computed" style={{ color: c.quedaTensao > 4 ? 'var(--accent-red)' : c.quedaTensao > 3 ? 'var(--accent-yellow)' : 'var(--accent-cyan)' }}>
                    {c.quedaTensao > 0 ? c.quedaTensao.toFixed(2) : '—'}
                  </td>
                  <td title={c.validations.map(v => v.message).join('\n')}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <StatusIcon status={c.status} />
                      <span className={`status-badge status-${c.status}`} style={{ fontSize: '0.65rem', padding: '1px 6px' }}>
                        {c.status === 'ok' ? 'OK' : c.status === 'warning' ? 'ATENÇÃO' : 'ERRO'}
                      </span>
                    </div>
                  </td>
                  <td>
                    <button className="btn btn-icon btn-secondary" onClick={() => removeCircuit(c.id)} title="Remover circuito" style={{ width: 28, height: 28, padding: 0 }}>
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Resumo e alertas detalhados */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 20 }}>
        <div className="card">
          <div className="section-title" style={{ fontSize: '0.9rem' }}>📊 Resumo do Projeto</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {[
              ['Potência Instalada', `${(potTotal / 1000).toFixed(2)} kW`],
              ['Carga Total', `${(project.circuitos.reduce((s, c) => s + (c.potenciaAparente || 0), 0) / 1000).toFixed(2)} kVA`],
              ['Fator de Demanda', `${(calcularFatorDemanda(potTotal) * 100).toFixed(0)}%`],
              ['Pot. Demandada', `${(potTotal * calcularFatorDemanda(potTotal) / 1000).toFixed(2)} kW`],
              ['Consumo Est.', `${calcularConsumoMensal(potTotal, 8, 30, calcularFatorDemanda(potTotal)).toFixed(0)} kWh/mês`],
              ['Circuitos', project.circuitos.length.toString()],
            ].map(([label, val]) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border)', fontSize: '0.8rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
                <span className="mono" style={{ fontWeight: 600 }}>{val}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="section-title" style={{ fontSize: '0.9rem' }}>⚠️ Validações</div>
          <div style={{ maxHeight: 200, overflowY: 'auto' }}>
            {project.circuitos.flatMap(c => c.validations.filter(v => v.level !== 'ok').map(v => (
              <div key={`${c.id}-${v.code}`} className={`alert-item alert-${v.level}`} style={{ marginBottom: 4, padding: '6px 10px' }}>
                <StatusIcon status={v.level} />
                <div style={{ fontSize: '0.75rem' }}>
                  <strong>{c.ambiente} — {c.carga}:</strong> {v.message}
                </div>
              </div>
            )))}
            {project.circuitos.every(c => c.validations.every(v => v.level === 'ok')) && (
              <div style={{ textAlign: 'center', padding: 16, color: 'var(--accent-green)', fontSize: '0.8rem' }}>
                <CheckCircle size={20} style={{ marginBottom: 4 }} /><br />
                Todos os circuitos estão dentro da norma NBR 5410
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
