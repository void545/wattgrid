'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, FolderKanban, Calculator, Cpu, GitFork, FileText, Settings, Zap } from 'lucide-react';

const navItems = [
  { label: 'Principal', items: [
    { href: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { href: '/projetos', icon: FolderKanban, label: 'Projetos' },
    { href: '/calculos', icon: Calculator, label: 'Cálculos' },
  ]},
  { label: 'Engenharia', items: [
    { href: '/automacao', icon: Cpu, label: 'Automação' },
    { href: '/diagramas', icon: GitFork, label: 'Diagramas' },
    { href: '/relatorios', icon: FileText, label: 'Relatórios' },
  ]},
  { label: 'Sistema', items: [
    { href: '/configuracoes', icon: Settings, label: 'Configurações' },
  ]},
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon"><Zap size={18} /></div>
        <h1>WattGrid</h1>
      </div>
      <nav className="sidebar-nav">
        {navItems.map((section) => (
          <div key={section.label}>
            <div className="sidebar-section-label">{section.label}</div>
            {section.items.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link key={item.href} href={item.href} className={`nav-item ${isActive ? 'active' : ''}`}>
                  <Icon className="nav-icon" size={18} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span className="led led-on"></span>
          NBR 5410 · v1.0
        </div>
      </div>
    </aside>
  );
}
