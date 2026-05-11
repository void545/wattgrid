'use client';
import { Search, Bell, Save } from 'lucide-react';
import { usePathname } from 'next/navigation';

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/projetos': 'Projetos Elétricos',
  '/calculos': 'Cálculos Técnicos',
  '/automacao': 'Automação Industrial',
  '/diagramas': 'Editor de Diagramas',
  '/relatorios': 'Relatórios',
  '/configuracoes': 'Configurações',
};

export default function Header() {
  const pathname = usePathname();
  const title = pageTitles[pathname] || 'WattGrid';

  return (
    <header className="header">
      <h2 className="header-title">{title}</h2>
      <div className="header-search">
        <Search className="search-icon" size={16} />
        <input type="text" placeholder="Buscar circuitos, projetos... (Ctrl+F)" />
      </div>
      <div className="header-actions">
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--accent-green)', padding: '4px 10px', background: 'rgba(16,185,129,0.1)', borderRadius: 'var(--radius)', border: '1px solid rgba(16,185,129,0.2)' }}>
          <Save size={13} />
          <span>Salvo</span>
        </div>
        <button className="btn btn-icon btn-secondary" title="Notificações" style={{ position: 'relative' }}>
          <Bell size={16} />
          <span style={{ position: 'absolute', top: '2px', right: '2px', width: '8px', height: '8px', background: 'var(--accent-red)', borderRadius: '50%', border: '2px solid var(--bg-secondary)' }}></span>
        </button>
      </div>
    </header>
  );
}
