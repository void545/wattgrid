'use client';
import { useState } from 'react';
import { Calculator, Zap, Cable, Shield, TrendingDown } from 'lucide-react';
import { calcularCorrente, selecionarBitola, selecionarDisjuntor, calcularQuedaTensao, calcularPotenciaAparente, calcularFatorDemanda, calcularConsumoMensal } from '@/lib/calculations/electrical';
import type { FaseType, ConductorMaterial } from '@/lib/types/circuit';

function CalcCard({ title, icon: Icon, children }: { title: string; icon: React.ElementType; children: React.ReactNode }) {
  return (
    <div className="card">
      <div className="section-title" style={{ fontSize: '0.9rem' }}><Icon size={16} /> {title}</div>
      {children}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="form-group"><label className="form-label">{label}</label>{children}</div>;
}

function Result({ label, value, unit, color }: { label: string; value: string; unit?: string; color?: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius)', marginBottom: 6 }}>
      <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{label}</span>
      <span className="mono" style={{ fontWeight: 700, color: color || 'var(--accent-cyan)' }}>{value}{unit && <span style={{ fontSize: '0.7rem', opacity: 0.7, marginLeft: 3 }}>{unit}</span>}</span>
    </div>
  );
}

export default function CalculosPage() {
  const [pot, setPot] = useState(1000);
  const [tensao, setTensao] = useState(220);
  const [fp, setFp] = useState(0.92);
  const [fases, setFases] = useState<FaseType>('monofasico');
  const [dist, setDist] = useState(20);
  const [mat, setMat] = useState<ConductorMaterial>('cobre');

  const corrente = calcularCorrente(pot, tensao, fp, fases);
  const bitola = selecionarBitola(corrente, 'tomada');
  const disjuntor = selecionarDisjuntor(corrente);
  const queda = calcularQuedaTensao(corrente, dist, bitola, tensao, fases, mat);
  const pa = calcularPotenciaAparente(pot, fp);
  const fd = calcularFatorDemanda(pot);
  const consumo = calcularConsumoMensal(pot, 8, 30, fd);

  return (
    <div>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 20 }}>Calculadora técnica interativa — os resultados atualizam em tempo real conforme você altera os valores.</p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <CalcCard title="Dados de Entrada" icon={Calculator}>
          <Field label="Potência (W)"><input className="form-input" type="number" value={pot} onChange={e => setPot(Number(e.target.value))} min={0} /></Field>
          <Field label="Tensão (V)">
            <select className="form-select" value={tensao} onChange={e => setTensao(Number(e.target.value))}>
              <option value={127}>127V</option><option value={220}>220V</option><option value={380}>380V</option><option value={440}>440V</option>
            </select>
          </Field>
          <Field label="Fator de Potência"><input className="form-input" type="number" value={fp} onChange={e => setFp(Number(e.target.value))} step={0.01} min={0.5} max={1} /></Field>
          <Field label="Fases">
            <select className="form-select" value={fases} onChange={e => setFases(e.target.value as FaseType)}>
              <option value="monofasico">Monofásico</option><option value="bifasico">Bifásico</option><option value="trifasico">Trifásico</option>
            </select>
          </Field>
          <Field label="Distância (m)"><input className="form-input" type="number" value={dist} onChange={e => setDist(Number(e.target.value))} min={1} /></Field>
          <Field label="Material do Condutor">
            <select className="form-select" value={mat} onChange={e => setMat(e.target.value as ConductorMaterial)}>
              <option value="cobre">Cobre</option><option value="aluminio">Alumínio</option>
            </select>
          </Field>
        </CalcCard>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <CalcCard title="Resultados Automáticos" icon={Zap}>
            <Result label="Corrente de Projeto" value={corrente.toFixed(2)} unit="A" />
            <Result label="Potência Aparente" value={pa.toFixed(1)} unit="VA" />
            <Result label="Fator de Demanda" value={`${(fd * 100).toFixed(0)}%`} />
            <Result label="Consumo Estimado" value={consumo.toFixed(0)} unit="kWh/mês" />
          </CalcCard>
          <CalcCard title="Dimensionamento" icon={Cable}>
            <Result label="Bitola Sugerida" value={bitola.toString()} unit="mm²" color="var(--accent-green)" />
            <Result label="Disjuntor Sugerido" value={`${disjuntor}`} unit="A" color="var(--accent-blue)" />
            <Result label="Queda de Tensão" value={queda.toFixed(2)} unit="%" color={queda > 4 ? 'var(--accent-red)' : queda > 3 ? 'var(--accent-yellow)' : 'var(--accent-green)'} />
          </CalcCard>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="section-title" style={{ fontSize: '0.9rem' }}><Shield size={16} /> Fórmulas Utilizadas (NBR 5410)</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: '0.8rem' }}>
          {[
            ['Corrente Monofásica', 'I = P / (V × FP)'],
            ['Corrente Trifásica', 'I = P / (V × FP × √3)'],
            ['Queda de Tensão', 'ΔV% = (K × ρ × L × I) / (S × V) × 100'],
            ['Potência Aparente', 'S = P / FP'],
            ['Coordenação', 'I_b ≤ I_n ≤ I_z'],
            ['Atuação Disj.', 'I₂ ≤ 1,45 × I_z'],
          ].map(([label, formula]) => (
            <div key={label} style={{ padding: '8px 12px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius)', borderLeft: '3px solid var(--accent-blue)' }}>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginBottom: 2 }}>{label}</div>
              <div className="mono" style={{ color: 'var(--accent-cyan)' }}>{formula}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
