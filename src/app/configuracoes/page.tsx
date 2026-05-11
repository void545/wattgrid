'use client';
import { useState, useEffect } from 'react';
import { Settings, Save, RotateCcw, Trash2, Download, Upload, Info } from 'lucide-react';
import { getSettings, saveSettings, DEFAULT_SETTINGS, type AppSettings, getProjects, saveProjects } from '@/lib/storage/localStorage';

export default function ConfiguracoesPage() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);

  useEffect(() => { setSettings(getSettings()); }, []);

  const handleSave = () => {
    saveSettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleReset = () => { setSettings(DEFAULT_SETTINGS); saveSettings(DEFAULT_SETTINGS); };

  const handleExport = () => {
    const data = { settings, projects: getProjects(), exportDate: new Date().toISOString(), version: '1.0' };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'wattgrid_backup.json'; a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file'; input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target?.result as string);
          if (data.settings) { saveSettings(data.settings); setSettings(data.settings); }
          if (data.projects) saveProjects(data.projects);
          alert('Dados importados com sucesso!');
        } catch { alert('Erro ao importar arquivo.'); }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const clearAll = () => {
    if (confirm('Tem certeza? Isso apagará TODOS os dados salvos.')) {
      localStorage.clear();
      setSettings(DEFAULT_SETTINGS);
      alert('Dados limpos. Recarregue a página.');
    }
  };

  return (
    <div style={{ maxWidth: 700 }}>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 20 }}>Configure os parâmetros padrão do sistema, exporte e importe dados.</p>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="section-title" style={{ fontSize: '0.9rem' }}><Settings size={16} /> Parâmetros Técnicos Padrão</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Tensão Padrão</label>
            <select className="form-select" value={settings.tensaoPadrao} onChange={e => setSettings(s => ({ ...s, tensaoPadrao: Number(e.target.value) }))}>
              <option value={127}>127V</option><option value={220}>220V</option><option value={380}>380V</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Frequência</label>
            <select className="form-select" value={settings.frequencia} onChange={e => setSettings(s => ({ ...s, frequencia: Number(e.target.value) }))}>
              <option value={60}>60 Hz</option><option value={50}>50 Hz</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Material do Condutor</label>
            <select className="form-select" value={settings.materialCondutor} onChange={e => setSettings(s => ({ ...s, materialCondutor: e.target.value as 'cobre' | 'aluminio' }))}>
              <option value="cobre">Cobre</option><option value="aluminio">Alumínio</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Temperatura Ambiente (°C)</label>
            <input className="form-input" type="number" value={settings.temperaturaAmbiente} onChange={e => setSettings(s => ({ ...s, temperaturaAmbiente: Number(e.target.value) }))} min={15} max={60} />
          </div>
          <div className="form-group">
            <label className="form-label">Método de Instalação</label>
            <select className="form-select" value={settings.metodoInstalacao} onChange={e => setSettings(s => ({ ...s, metodoInstalacao: e.target.value }))}>
              <option value="B1">B1 - Eletroduto embutido</option>
              <option value="B2">B2 - Eletroduto aparente</option>
              <option value="C">C - Ao ar livre (parede)</option>
              <option value="E">E - Bandeja perfurada</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Horas de uso/dia</label>
            <input className="form-input" type="number" value={settings.horasUsoDia} onChange={e => setSettings(s => ({ ...s, horasUsoDia: Number(e.target.value) }))} min={1} max={24} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button className="btn btn-primary btn-sm" onClick={handleSave}><Save size={13} /> Salvar</button>
          <button className="btn btn-secondary btn-sm" onClick={handleReset}><RotateCcw size={13} /> Restaurar Padrão</button>
          {saved && <span style={{ fontSize: '0.75rem', color: 'var(--accent-green)', padding: '6px 0' }}>✓ Configurações salvas</span>}
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="section-title" style={{ fontSize: '0.9rem' }}><Download size={16} /> Dados</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn-secondary btn-sm" onClick={handleExport}><Download size={13} /> Exportar Backup (JSON)</button>
          <button className="btn btn-secondary btn-sm" onClick={handleImport}><Upload size={13} /> Importar Backup</button>
          <button className="btn btn-danger btn-sm" onClick={clearAll}><Trash2 size={13} /> Limpar Tudo</button>
        </div>
      </div>

      <div className="card">
        <div className="section-title" style={{ fontSize: '0.9rem' }}><Info size={16} /> Sobre</div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.8 }}>
          <div><strong>WattGrid</strong> v1.0 — Sistema de Engenharia Elétrica Inteligente</div>
          <div>Norma de referência: <strong>NBR 5410</strong> — Instalações Elétricas de Baixa Tensão</div>
          <div>Cálculos: Corrente, bitola, disjuntor, queda de tensão, demanda, consumo</div>
          <div>Validações: Semáforo de status (OK / Atenção / Erro Crítico)</div>
          <div style={{ marginTop: 8, color: 'var(--text-muted)', fontSize: '0.7rem' }}>Os cálculos são orientativos. Sempre consulte um profissional habilitado para projetos elétricos.</div>
        </div>
      </div>
    </div>
  );
}
