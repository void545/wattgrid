'use client';
import { useState, useCallback, useRef } from 'react';
import { Download, ZoomIn, ZoomOut, Plus, Trash2, Move } from 'lucide-react';

interface DiagramNode {
  id: string; type: string; label: string; x: number; y: number; selected?: boolean;
}
interface DiagramWire {
  id: string; from: string; to: string;
}

const SYMBOLS = [
  { type: 'disjuntor', label: 'Disjuntor', icon: '⚡' },
  { type: 'contator', label: 'Contator', icon: '⊞' },
  { type: 'motor', label: 'Motor', icon: 'Ⓜ' },
  { type: 'rele', label: 'Relé', icon: '◈' },
  { type: 'fusivel', label: 'Fusível', icon: '⧫' },
  { type: 'transformador', label: 'Transformador', icon: '⊠' },
  { type: 'resistor', label: 'Resistor', icon: '≋' },
  { type: 'capacitor', label: 'Capacitor', icon: '⊟' },
  { type: 'terra', label: 'Terra', icon: '⏚' },
  { type: 'barramento', label: 'Barramento', icon: '═' },
  { type: 'sensor', label: 'Sensor', icon: '◉' },
  { type: 'lampada', label: 'Lâmpada', icon: '💡' },
];

const COLORS: Record<string, string> = {
  disjuntor: '#3b82f6', contator: '#f59e0b', motor: '#10b981', rele: '#8b5cf6',
  fusivel: '#ef4444', transformador: '#06b6d4', resistor: '#ec4899', capacitor: '#f97316',
  terra: '#6b7280', barramento: '#e2e8f0', sensor: '#14b8a6', lampada: '#fbbf24',
};

let nodeId = 1;

export default function DiagramasPage() {
  const [nodes, setNodes] = useState<DiagramNode[]>([
    { id: 'n1', type: 'barramento', label: 'Barramento L1', x: 300, y: 50 },
    { id: 'n2', type: 'disjuntor', label: 'DJ1 - 25A', x: 300, y: 140 },
    { id: 'n3', type: 'contator', label: 'K1', x: 300, y: 230 },
    { id: 'n4', type: 'motor', label: 'M1 - 3CV', x: 300, y: 320 },
    { id: 'n5', type: 'rele', label: 'F1 - Térmico', x: 480, y: 230 },
  ]);
  const [wires, setWires] = useState<DiagramWire[]>([
    { id: 'w1', from: 'n1', to: 'n2' },
    { id: 'w2', from: 'n2', to: 'n3' },
    { id: 'w3', from: 'n3', to: 'n4' },
    { id: 'w4', from: 'n3', to: 'n5' },
  ]);
  const [zoom, setZoom] = useState(1);
  const [dragging, setDragging] = useState<string | null>(null);
  const [connecting, setConnecting] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const addNode = (type: string, label: string) => {
    const id = `n${++nodeId}`;
    setNodes(prev => [...prev, { id, type, label, x: 200 + Math.random() * 200, y: 150 + Math.random() * 200 }]);
  };

  const handleMouseDown = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (connecting) {
      if (connecting !== id) {
        setWires(prev => [...prev, { id: `w${Date.now()}`, from: connecting, to: id }]);
      }
      setConnecting(null);
    } else {
      setDragging(id);
      setSelected(id);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragging || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / zoom;
    const y = (e.clientY - rect.top) / zoom;
    setNodes(prev => prev.map(n => n.id === dragging ? { ...n, x, y } : n));
  };

  const handleMouseUp = () => setDragging(null);

  const deleteSelected = () => {
    if (!selected) return;
    setNodes(prev => prev.filter(n => n.id !== selected));
    setWires(prev => prev.filter(w => w.from !== selected && w.to !== selected));
    setSelected(null);
  };

  return (
    <div>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 16 }}>Editor de diagramas unifilares e de comando. Arraste componentes da paleta e conecte-os.</p>
      <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 16, height: 'calc(100vh - 180px)' }}>
        {/* Palette */}
        <div className="card" style={{ overflowY: 'auto' }}>
          <div className="section-title" style={{ fontSize: '0.85rem' }}>Símbolos</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {SYMBOLS.map(s => (
              <button key={s.type} className="btn btn-secondary btn-sm" style={{ justifyContent: 'flex-start', fontSize: '0.75rem' }} onClick={() => addNode(s.type, s.label)}>
                <span style={{ fontSize: '1rem', width: 22, textAlign: 'center' }}>{s.icon}</span>{s.label}
              </button>
            ))}
          </div>
          <div style={{ marginTop: 16 }}>
            <div className="section-title" style={{ fontSize: '0.85rem' }}>Ferramentas</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <button className="btn btn-secondary btn-sm" onClick={() => setConnecting(selected)} disabled={!selected}><Plus size={13} /> Conectar</button>
              <button className="btn btn-danger btn-sm" onClick={deleteSelected} disabled={!selected}><Trash2 size={13} /> Excluir</button>
              <button className="btn btn-secondary btn-sm" onClick={() => setZoom(z => Math.min(2, z + 0.1))}><ZoomIn size={13} /> Zoom +</button>
              <button className="btn btn-secondary btn-sm" onClick={() => setZoom(z => Math.max(0.3, z - 0.1))}><ZoomOut size={13} /> Zoom -</button>
            </div>
          </div>
        </div>

        {/* Canvas */}
        <div className="card" style={{ padding: 0, overflow: 'hidden', position: 'relative', cursor: dragging ? 'grabbing' : 'default' }}>
          {connecting && <div style={{ position: 'absolute', top: 8, left: '50%', transform: 'translateX(-50%)', zIndex: 10, padding: '4px 12px', background: 'var(--accent-blue)', borderRadius: 'var(--radius)', fontSize: '0.75rem', color: 'white' }}>Clique no destino para conectar</div>}
          <svg ref={svgRef} width="100%" height="100%" onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onClick={() => setSelected(null)} style={{ background: 'var(--bg-primary)', transform: `scale(${zoom})`, transformOrigin: '0 0' }}>
            <defs>
              <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(30,41,59,0.5)" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="5000" height="5000" fill="url(#grid)" />

            {/* Wires */}
            {wires.map(w => {
              const from = nodes.find(n => n.id === w.from);
              const to = nodes.find(n => n.id === w.to);
              if (!from || !to) return null;
              return <line key={w.id} x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="var(--text-muted)" strokeWidth={2} />;
            })}

            {/* Nodes */}
            {nodes.map(n => {
              const color = COLORS[n.type] || '#64748b';
              const isSelected = selected === n.id;
              return (
                <g key={n.id} onMouseDown={e => handleMouseDown(n.id, e)} style={{ cursor: 'grab' }}>
                  {isSelected && <rect x={n.x - 32} y={n.y - 32} width={64} height={64} fill="none" stroke={color} strokeWidth={2} strokeDasharray="4 2" rx={6} />}
                  <rect x={n.x - 28} y={n.y - 28} width={56} height={56} fill="var(--bg-card)" stroke={color} strokeWidth={isSelected ? 2 : 1.5} rx={4} />
                  <text x={n.x} y={n.y + 2} textAnchor="middle" dominantBaseline="middle" fill={color} fontSize={18}>
                    {SYMBOLS.find(s => s.type === n.type)?.icon || '?'}
                  </text>
                  <text x={n.x} y={n.y + 40} textAnchor="middle" fill="var(--text-secondary)" fontSize={9} fontFamily="var(--font-sans)">
                    {n.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
}
