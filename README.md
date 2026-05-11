# ⚡ WattGrid — Engenharia Elétrica Inteligente

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" />
  <img src="https://img.shields.io/badge/TypeScript-5-blue?logo=typescript" />
  <img src="https://img.shields.io/badge/TailwindCSS-4-06B6D4?logo=tailwindcss" />
  <img src="https://img.shields.io/badge/NBR_5410-Compliant-green" />
  <img src="https://img.shields.io/badge/License-MIT-yellow" />
</p>

Sistema web profissional de engenharia elétrica que combina **dashboard inteligente**, **planilha automatizada**, **automação industrial**, **cálculos técnicos** e **relatórios** — tudo com visual moderno estilo SCADA/HMI.

---

## 🎯 Visão Geral

WattGrid é uma ferramenta completa para engenheiros eletricistas e projetistas, funcionando como uma **planilha automatizada profissional** com:

- ✅ Cálculos automáticos em tempo real (NBR 5410)
- ✅ Validações técnicas com sistema de semáforo (🟢🟡🔴)
- ✅ Alertas de erro e sobrecarga
- ✅ Geração de relatórios técnicos
- ✅ Simulação de automação industrial
- ✅ Editor de diagramas elétricos
- ✅ Interface dark mode estilo industrial

---

## 📸 Screenshots

### Dashboard Principal
![Dashboard](docs/screenshots/dashboard.png)

### Planilha de Projetos Elétricos
![Projetos](docs/screenshots/projetos.png)

### Automação Industrial
![Automação](docs/screenshots/automacao.png)

---

## 🚀 Módulos

### 📊 Dashboard
- Cards de resumo: potência total, carga, fator de demanda, consumo estimado
- Gráficos interativos (Recharts): barras, pizza, área
- Painel de alertas técnicos em tempo real
- Status do sistema com indicadores visuais

### ⚡ Projetos Elétricos (Planilha Inteligente)
- Tabela editável estilo Excel com cálculos automáticos
- Campos: ambiente, carga, potência, tensão, fases, FP, distância
- **Cálculos automáticos:** corrente, bitola sugerida, disjuntor, queda de tensão
- Validação por circuito com semáforo de status
- Adicionar/remover circuitos dinamicamente
- Resumo do projeto e lista de validações

### 🔢 Cálculos Técnicos
- Calculadora interativa com resultados em tempo real
- Dimensionamento de cabos, disjuntores, queda de tensão
- Referência visual das fórmulas NBR 5410

### 🔧 Automação Industrial
- **Monitor I/O:** Entradas/saídas digitais com LEDs, analógicas com barras
- **Controle PID:** Ajuste de Kp, Ki, Kd com gráfico de resposta em tempo real
- **Simulação:** Toggle ON/OFF de dispositivos da planta

### 📐 Diagramas
- Editor visual SVG com grid
- Paleta de símbolos elétricos (disjuntor, contator, motor, relé, etc.)
- Drag & drop para posicionar componentes
- Conexão de componentes com linhas
- Zoom e seleção

### 📄 Relatórios
- Memorial de cálculo completo
- Lista de materiais automática
- Relatório técnico com tabela
- Exportação CSV
- Impressão PDF

### ⚙️ Configurações
- Tensão padrão, frequência, material do condutor
- Temperatura ambiente, método de instalação
- Import/export de backup (JSON)

---

## 🔬 Cálculos Implementados (NBR 5410)

| Cálculo | Fórmula |
|---------|---------|
| Corrente Monofásica | `I = P / (V × FP)` |
| Corrente Trifásica | `I = P / (V × FP × √3)` |
| Queda de Tensão | `ΔV% = (K × ρ × L × I) / (S × V) × 100` |
| Potência Aparente | `S = P / FP` |
| Coordenação Proteção | `I_b ≤ I_n ≤ I_z` |
| Corrente Convencional | `I₂ ≤ 1,45 × I_z` |
| Fator de Demanda | Tabela NBR 5410 por faixa de potência |
| Consumo Mensal | `kWh = P(kW) × h/dia × dias × FD` |

### Validações Técnicas

- 🟢 **OK** — Circuito dentro da norma
- 🟡 **Atenção** — Queda de tensão 3-4%, FP baixo, carga próxima do limite
- 🔴 **Erro** — Bitola insuficiente, disjuntor incompatível, sobrecarga, ΔV > 4%

Mensagens de alerta:
- "Bitola insuficiente para corrente calculada"
- "Queda de tensão acima do permitido"
- "Disjuntor incompatível com o cabo"
- "Sobrecarga detectada — risco de aquecimento"
- "Fator de potência muito baixo"

---

## 🛠️ Tecnologias

| Tecnologia | Uso |
|-----------|-----|
| [Next.js 16](https://nextjs.org) | Framework React (App Router) |
| [TypeScript](https://typescriptlang.org) | Tipagem estática |
| [TailwindCSS 4](https://tailwindcss.com) | Estilização |
| [Recharts](https://recharts.org) | Gráficos interativos |
| [Lucide React](https://lucide.dev) | Ícones |
| [uuid](https://github.com/uuidjs/uuid) | Geração de IDs |

---

## 📦 Instalação

```bash
# Clonar o repositório
git clone https://github.com/SEU_USUARIO/wattgrid.git
cd wattgrid

# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) no navegador.

---

## 📁 Estrutura do Projeto

```
src/
├── app/                        # Páginas (App Router)
│   ├── page.tsx                # Dashboard
│   ├── projetos/page.tsx       # Planilha de circuitos
│   ├── calculos/page.tsx       # Calculadora técnica
│   ├── automacao/page.tsx      # Automação industrial
│   ├── diagramas/page.tsx      # Editor de diagramas
│   ├── relatorios/page.tsx     # Relatórios
│   └── configuracoes/page.tsx  # Configurações
├── components/
│   └── layout/                 # Sidebar + Header
├── lib/
│   ├── calculations/           # Motor de cálculos elétricos
│   │   ├── electrical.ts       # Fórmulas NBR 5410
│   │   └── validation.ts       # Validações técnicas
│   ├── data/                   # Tabelas de referência
│   │   ├── wireTable.ts        # Cabos (ampacidade, resistência)
│   │   └── breakerTable.ts     # Disjuntores comerciais
│   ├── storage/                # Persistência local
│   └── types/                  # Tipos TypeScript
```

---

## 🗺️ Roadmap

### Fase 2 (Próximas funcionalidades)
- [ ] Autenticação (Supabase Auth)
- [ ] Banco de dados PostgreSQL (Prisma + Supabase)
- [ ] Assistente IA com sugestões técnicas
- [ ] Importação/exportação Excel (xlsx)
- [ ] Atalhos de teclado avançados
- [ ] Autosave com histórico de versões
- [ ] Compartilhamento de projetos
- [ ] Templates prontos de projetos

### Fase 3 (Futuro)
- [ ] Cálculo fotovoltaico
- [ ] Dimensionamento de transformador
- [ ] SPDA e aterramento
- [ ] Curto-circuito e seletividade
- [ ] Integração com normas NBR
- [ ] Integração AutoCAD / Revit / BIM
- [ ] App mobile (React Native)
- [ ] Modo offline (PWA)
- [ ] SaaS multiempresa

---

## ⚠️ Aviso Importante

> Os cálculos são orientativos e baseados na NBR 5410. **Sempre consulte um engenheiro eletricista habilitado** para projetos reais. Este software não substitui a análise profissional.

---

## 📄 Licença

MIT License — veja [LICENSE](LICENSE) para detalhes.

---

## 🤝 Contribuindo

Contribuições são bem-vindas! Abra uma issue ou pull request.

1. Fork o projeto
2. Crie sua branch (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request
