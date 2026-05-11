'use client';
import { useState, useEffect, useRef } from 'react';
import { Cpu, Activity, Thermometer, Gauge, Plus, Trash2, Play, Pause, RotateCcw } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

interface IOPoint { id: string; nome: string; tipo: 'DI' | 'DO' | 'AI' | 'AO'; endereco: string; valor: number; descricao: string; }
interface TagItem { id: string; nome: string; tipo: string; valor: string; grupo: string; }
interface PIDState { kp: number; ki: number; kd: number; sp: number; pv: number; mv: number; running: boolean; data: Array<{ t: number; sp: number; pv: number; mv: number }>; }

const defaultIOs: IOPoint[] = [
  { id: '1', nome: 'Sensor Presença', tipo: 'DI', endereco: 'I0.0', valor: 1, descricao: 'Sensor de presença sala' },
  { id: '2', nome: 'Botão Liga', tipo: 'DI', endereco: 'I0.1', valor: 0, descricao: 'Botão de partida' },
  { id: '3', nome: 'Fim de Curso', tipo: 'DI', endereco: 'I0.2', valor: 1, descricao: 'Sensor fim de curso' },
  { id: '4', nome: 'Motor Bomba', tipo: 'DO', endereco: 'Q0.0', valor: 0, descricao: 'Contator bomba principal' },
  { id: '5', nome: 'Válvula V1', tipo: 'DO', endereco: 'Q0.1', valor: 1, descricao: 'Válvula solenoide' },
  { id: '6', nome: 'Alarme Sonoro', tipo: 'DO', endereco: 'Q0.2', valor: 0, descricao: 'Sirene de alarme' },
  { id: '7', nome: 'Temp. Tanque', tipo: 'AI', endereco: 'IW64', valor: 45.2, descricao: 'PT100 tanque principal' },
  { id: '8', nome: 'Nível Reserv.', tipo: 'AI', endereco: 'IW66', valor: 72.5, descricao: 'Transmissor 4-20mA' },
  { id: '9', nome: 'Vel. Motor', tipo: 'AO', endereco: 'QW64', valor: 85.0, descricao: 'Referência inversor' },
];

function LED({ on, color }: { on: boolean; color?: string }) {
  return <span className={`led ${on ? 'led-on' : 'led-off'}`} style={on && color ? { background: color, boxShadow: `0 0 8px ${color}` } : {}}></span>;
}

export default function AutomacaoPage() {
  const [tab, setTab] = useState<'io' | 'pid' | 'sim'>('io');
  const [ios, setIos] = useState<IOPoint[]>(defaultIOs);
  const [pid, setPid] = useState<PIDState>({ kp: 2.0, ki: 0.5, kd: 0.1, sp: 50, pv: 20, mv: 0, running: false, data: [] });
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const pidRef = useRef(pid);
  pidRef.current = pid;

  const toggleIO = (id: string) => {
    setIos(prev => prev.map(io => io.id === id ? { ...io, valor: io.tipo.startsWith('D') ? (io.valor ? 0 : 1) : io.valor } : io));
  };

  // PID simulation
  useEffect(() => {
    if (pid.running && !intervalRef.current) {
      let integral = 0;
      let prevError = 0;
      let t = pid.data.length;
      intervalRef.current = setInterval(() => {
        const p = pidRef.current;
        const error = p.sp - p.pv;
        integral += error * 0.1;
        const derivative = (error - prevError) / 0.1;
        const mv = Math.max(0, Math.min(100, p.kp * error + p.ki * integral + p.kd * derivative));
        const noise = (Math.random() - 0.5) * 2;
        const newPv = p.pv + (mv - p.pv) * 0.05 + noise;
        prevError = error;
        t++;
        setPid(prev => ({
          ...prev, pv: newPv, mv,
          data: [...prev.data.slice(-60), { t, sp: prev.sp, pv: newPv, mv }]
        }));
      }, 200);
    } else if (!pid.running && intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [pid.running]);

  const tabs = [
    { key: 'io', label: 'Monitor I/O', icon: Cpu },
    { key: 'pid', label: 'Controle PID', icon: Gauge },
    { key: 'sim', label: 'Simulação', icon: Activity },
  ] as const;

  return (
    <div>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 16 }}>Painel de automação industrial com monitoramento de I/O, controle PID e simulação de estados.</p>
      <div className="tabs">
        {tabs.map(t => <button key={t.key} className={`tab ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}><t.icon size={14} style={{ marginRight: 4 }} />{t.label}</button>)}
      </div>

      {tab === 'io' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {/* Digitais */}
            <div className="card">
              <div className="section-title" style={{ fontSize: '0.9rem' }}>Entradas/Saídas Digitais</div>
              <table className="data-table">
                <thead><tr><th>End.</th><th>Nome</th><th>Tipo</th><th>Estado</th><th>Ação</th></tr></thead>
                <tbody>
                  {ios.filter(io => io.tipo.startsWith('D')).map(io => (
                    <tr key={io.id}>
                      <td className="mono" style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)' }}>{io.endereco}</td>
                      <td style={{ fontSize: '0.8rem' }}>{io.nome}</td>
                      <td><span className="status-badge" style={{ background: io.tipo === 'DI' ? 'rgba(59,130,246,0.15)' : 'rgba(245,158,11,0.15)', color: io.tipo === 'DI' ? 'var(--accent-blue)' : 'var(--accent-yellow)', fontSize: '0.65rem' }}>{io.tipo}</span></td>
                      <td><LED on={!!io.valor} /> <span className="mono" style={{ fontSize: '0.75rem', marginLeft: 6 }}>{io.valor ? 'ON' : 'OFF'}</span></td>
                      <td><button className="btn btn-sm btn-secondary" onClick={() => toggleIO(io.id)} style={{ fontSize: '0.7rem' }}>Toggle</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Analógicas */}
            <div className="card">
              <div className="section-title" style={{ fontSize: '0.9rem' }}>Entradas/Saídas Analógicas</div>
              <table className="data-table">
                <thead><tr><th>End.</th><th>Nome</th><th>Tipo</th><th>Valor</th><th>Barra</th></tr></thead>
                <tbody>
                  {ios.filter(io => io.tipo.startsWith('A')).map(io => (
                    <tr key={io.id}>
                      <td className="mono" style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)' }}>{io.endereco}</td>
                      <td style={{ fontSize: '0.8rem' }}>{io.nome}</td>
                      <td><span className="status-badge" style={{ background: 'rgba(139,92,246,0.15)', color: 'var(--accent-purple)', fontSize: '0.65rem' }}>{io.tipo}</span></td>
                      <td className="mono" style={{ fontWeight: 600 }}>{typeof io.valor === 'number' ? io.valor.toFixed(1) : io.valor}</td>
                      <td style={{ width: 100 }}>
                        <div style={{ height: 8, background: 'var(--bg-secondary)', borderRadius: 4, overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${Math.min(100, Number(io.valor))}%`, background: `linear-gradient(90deg, var(--accent-blue), var(--accent-cyan))`, borderRadius: 4, transition: 'width 0.3s' }}></div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'pid' && (
        <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 16 }}>
          <div className="card">
            <div className="section-title" style={{ fontSize: '0.9rem' }}>Parâmetros PID</div>
            {[
              { label: 'Kp (Proporcional)', value: pid.kp, key: 'kp', step: 0.1, max: 10 },
              { label: 'Ki (Integral)', value: pid.ki, key: 'ki', step: 0.1, max: 5 },
              { label: 'Kd (Derivativo)', value: pid.kd, key: 'kd', step: 0.01, max: 2 },
              { label: 'Setpoint (SP)', value: pid.sp, key: 'sp', step: 1, max: 100 },
            ].map(p => (
              <div key={p.key} className="form-group">
                <label className="form-label">{p.label}</label>
                <input className="form-input" type="number" value={p.value} onChange={e => setPid(prev => ({ ...prev, [p.key]: Number(e.target.value) }))} step={p.step} min={0} max={p.max} />
              </div>
            ))}
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <button className={`btn btn-sm ${pid.running ? 'btn-danger' : 'btn-primary'}`} onClick={() => setPid(prev => ({ ...prev, running: !prev.running }))}>
                {pid.running ? <><Pause size={13} /> Parar</> : <><Play size={13} /> Iniciar</>}
              </button>
              <button className="btn btn-sm btn-secondary" onClick={() => setPid(prev => ({ ...prev, data: [], pv: 20, mv: 0 }))}>
                <RotateCcw size={13} /> Reset
              </button>
            </div>
            <div style={{ marginTop: 16, padding: 12, background: 'var(--bg-secondary)', borderRadius: 'var(--radius)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: '0.75rem' }}>
                <div>SP: <span className="mono text-cyan" style={{ fontWeight: 700 }}>{pid.sp.toFixed(1)}</span></div>
                <div>PV: <span className="mono text-green" style={{ fontWeight: 700 }}>{pid.pv.toFixed(1)}</span></div>
                <div>MV: <span className="mono text-yellow" style={{ fontWeight: 700 }}>{pid.mv.toFixed(1)}%</span></div>
                <div>Erro: <span className="mono" style={{ fontWeight: 700, color: Math.abs(pid.sp - pid.pv) > 5 ? 'var(--accent-red)' : 'var(--accent-green)' }}>{(pid.sp - pid.pv).toFixed(1)}</span></div>
              </div>
            </div>
          </div>
          <div className="card">
            <div className="section-title" style={{ fontSize: '0.9rem' }}>Resposta do Sistema</div>
            <div style={{ height: 350 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={pid.data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="t" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 10 }} domain={[0, 100]} />
                  <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                  <ReferenceLine y={pid.sp} stroke="var(--accent-cyan)" strokeDasharray="5 5" label={{ value: 'SP', fill: 'var(--accent-cyan)', fontSize: 10 }} />
                  <Line type="monotone" dataKey="pv" stroke="#10b981" strokeWidth={2} dot={false} name="PV" />
                  <Line type="monotone" dataKey="mv" stroke="#f59e0b" strokeWidth={1} dot={false} name="MV (%)" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {tab === 'sim' && (
        <div className="card">
          <div className="section-title" style={{ fontSize: '0.9rem' }}>🏭 Simulação de Planta Industrial</div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: 16 }}>Clique nos dispositivos para alternar o estado ON/OFF. Simulação em tempo real do processo.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
            {ios.map(io => (
              <div key={io.id} onClick={() => toggleIO(io.id)} style={{ background: 'var(--bg-secondary)', border: `1px solid ${io.valor ? 'var(--accent-green)' : 'var(--border)'}`, borderRadius: 'var(--radius-lg)', padding: 16, cursor: 'pointer', transition: 'all 0.2s', textAlign: 'center' }}>
                <LED on={!!io.valor} color={io.tipo === 'DO' ? '#f59e0b' : io.tipo === 'DI' ? '#3b82f6' : '#8b5cf6'} />
                <div style={{ fontSize: '0.8rem', fontWeight: 600, marginTop: 8 }}>{io.nome}</div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: 2 }}>{io.endereco} · {io.tipo}</div>
                <div className="mono" style={{ fontSize: '0.85rem', fontWeight: 700, marginTop: 6, color: io.valor ? 'var(--accent-green)' : 'var(--text-muted)' }}>
                  {io.tipo.startsWith('D') ? (io.valor ? 'ON' : 'OFF') : `${Number(io.valor).toFixed(1)}`}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
