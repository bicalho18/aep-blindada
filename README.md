# ErgoSentry GRO — Entrega P0 (Dashboard Executivo + Gestão Psicossocial)

**Data:** 22 de julho de 2026  
**Status:** Validado em 3 camadas ✓  
**Arquivos:** 6 (1 alterado + 5 novos)

---

## 📋 O Que Mudou

### Arquivo Alterado
- **`App.tsx`** (~103 KB)
  - ✅ Adicionado campo `criadoEm: string` a `AEPEntry`
  - ✅ Alterado tipo de aba para incluir `"inicio"` e `"gestaoPsicossocial"`
  - ✅ Padrão inicial de aba mudou para `"inicio"` (Dashboard Executivo)
  - ✅ Elevado estado psicossocial: 4 `useState` adicionados (unidades, participantes, campanhas, planos)
  - ✅ Importados os novos módulos (Gestaopsicossocial, DashboardExecutivo, tipos)
  - ✅ Adicionados 2 novos botões de navegação (tabs)
  - ✅ Adicionadas 2 novas renderizações de componentes

### Arquivos Novos (5)

1. **`Gestaopsocialtypes.ts`** (6.2 KB) — Tipos completos de dados para o módulo psicossocial
   - Estrutura Organizacional (Unidade, Setor, Cargo, Turno)
   - Participantes e Campanhas COPSOQ II
   - Respostas, Classificação de Risco, Planos de Ação
   - Biblioteca de Ações Recomendadas
   - Indicadores do Módulo

2. **`Gestaopsocialdata.ts`** (13 KB) — Dados iniciais (seeds) e helpers
   - UNIDADES_INICIAIS: 2 unidades de exemplo (São Paulo, Rio de Janeiro)
   - COPSOQ II real: 8 domínios + 1 pergunta por domínio (simplificação documentada)
   - BIBLIOTECA_ACOES: 8 ações recomendadas para diferentes domínios
   - Funções helper: calcularScoreDominio, classificarNivelRisco, etc.

3. **`Dashboardexecutivodata.ts`** (9.4 KB) — Funções de cálculo de indicadores
   - calcularMetricasAEP() — resume status de AEPs
   - calcularMaturidadeGestaoErgonomica() — escore 0-100 com 7 componentes
   - calcularRiscosPorNatureza() — agregação de riscos por tipo
   - gerarAlertasInteligentes() — cartões de alerta baseados em dados reais
   - calcularIndicadoresExecutivos() — agregação completa

4. **`Dashboardexecutivo.tsx`** (18 KB) — Componente visual do Dashboard
   - Cabeçalho com botão "Nova Avaliação"
   - Seção de KPIs (4 cards: total, em andamento, pendentes, vencidas)
   - Maturidade da Gestão Ergonômica (escore 0-100, barra visual, 7 componentes)
   - Alertas Inteligentes (cartões dinâmicos de severidade)
   - Inventário Ergonômico por Natureza (gráfico de barras + pizza SVG puro)
   - Plano de Ação (resumo de pendentes, atrasadas, concluídas)
   - Footer com timestamp

5. **`Gestaopsicossocial.tsx`** (17 KB) — Módulo principal de Gestão Psicossocial
   - Menu lateral responsivo (11 opções)
   - Dashboard básico (4 cards: campanhas, participantes, respostas, ações)
   - Campanhas: listagem de campanhas criadas
   - Questionários: visualização do COPSOQ II com 8 domínios
   - Participantes: CRUD básico
   - Estrutura Organizacional: árvore de unidades
   - Planos de Ação: listagem com status
   - Biblioteca: exibição das 8 ações recomendadas
   - Seções "em breve" (Resultados, Indicadores, Relatórios, Configurações) — com aviso visual

---

## 🚀 Como Instalar

### Passo 1: Descompactar o arquivo
```bash
unzip ergo-sentry-p0.zip
cd ergo-sentry-p0
```

### Passo 2: Copiar os arquivos para o seu projeto
Abra seu projeto no CodeSandbox ou ambiente local.  
**Copie os 6 arquivos para a pasta `src/` do seu projeto:**

- Substitua `src/App.tsx` (o arquivo será substituído com as alterações)
- Adicione os 5 novos arquivos (`.ts` e `.tsx`) na pasta `src/`

### Passo 3: Recarregar no CodeSandbox
Se estiver usando CodeSandbox:
1. Faça upload dos arquivos via drag-and-drop para a pasta `src/`
2. Ou copie o conteúdo de cada arquivo e cole no editor
3. O projeto vai recompilar automaticamente

### Passo 4: Testar
Abra a aplicação. Você deve:
1. ✅ Ver o **Dashboard Executivo** como tela inicial (aba "Inicio")
2. ✅ Visualizar KPIs, Maturidade, Alertas, Inventário Ergonômico
3. ✅ Navegar para "Gestão Psicossocial" via abas
4. ✅ Explorar o menu lateral com 11 opções

---

## 📊 Dashboard Executivo — Indicadores Exibidos

### Visão Geral (4 KPIs)
- **AEPs Cadastradas** — Total de avaliações criadas (com subtítulo: "X concluídas")
- **Em Andamento** — Avaliações com status "Sob Análise"
- **Pendentes** — Avaliações com status "Identificado" (aguardam análise)
- **Vencidas** — Placeholder para futuro rastreamento de prazos

### Maturidade da Gestão Ergonômica (0-100)
Indicador visual em círculo com 7 componentes:
1. **Diagnóstico Inicial** — Baseado em quantidade de AEPs criadas
2. **Inventário Ergonômico** — % de AEPs com macroAreaId caracterizada
3. **AEPs Concluídas** — % de AEPs com status "Controlado"
4. **Plano de Ação** — 60% se existem planos psicossociais, 0% caso contrário
5. **Reavaliações** — 0 (requer histórico temporal, não implementado ainda)
6. **Monitoramento** — 0 (requer histórico temporal)
7. **Indicadores** — 0 (requer histórico temporal)

**Nível:** Incompleto (<25), Básico (25-50), Defensável (50-75), Robusto (75+)

### Alertas Inteligentes (Dinâmicos)
Gerados em tempo real a partir de dados:
- "X AEPs Pendentes" (se existem)
- "X Ações Atrasadas" (se existem planos psicossociais)
- "Cobertura de AEP Insuficiente" (se < 5 AEPs)
- "Gestão de Fatores Psicossociais Não Iniciada" (se sem planos)

### Inventário Ergonômico
Riscos contados por natureza:
- Biomecânicos (vermelho)
- Organizacionais (laranja)
- Ambientais (amarelo)
- Cognitivos (azul)
- Psicossociais (rosa)

Exibidos em:
- Gráfico de barras horizontal
- Gráfico de pizza SVG (sem biblioteca externa)

### Plano de Ação
3 cards mostrando contagem de ações:
- Pendentes
- Atrasadas
- Concluídas

---

## 📱 Gestão Psicossocial — Funcionalidades

### Menu Lateral (11 opções)
1. **Dashboard** — Resumo (4 cards: campanhas, participantes, respostas, ações)
2. **Campanhas** — Listagem de campanhas COPSOQ II
3. **Questionários** — Visualização do COPSOQ II com 8 domínios reais
4. **Participantes** — CRUD de participantes (Ativo/Inativo)
5. **Estrutura Organizacional** — Árvore de unidades (São Paulo, Rio de Janeiro)
6. **Planos de Ação** — Listagem de planos com status (Planejamento, Em Andamento, Concluído)
7. **Biblioteca** — 8 ações recomendadas com tipo, esforço, efetividade
8. **Resultados** — _Em Breve_ (requer dados históricos)
9. **Indicadores** — _Em Breve_ (requer dados históricos)
10. **Relatórios** — _Em Breve_ (requer dados históricos)
11. **Configurações** — _Em Breve_

---

## ⚙️ Destaques Técnicos

### Tipos TypeScript Completos
- ✅ Todas as interfaces e tipos exportados corretamente
- ✅ Props bem tipadas para componentes React
- ✅ Sem `any` desnecessário

### Dados Reais (Não Inventados)
- ✅ Dashboard calcula indicadores a partir do estado real (entries, campanhas, planos)
- ✅ Alertas gerados dinamicamente conforme dados mudam
- ✅ Inventário Ergonômico conta riscos reais da AEP

### Responsividade
- ✅ Grid de cards adapta-se a mobile/tablet/desktop
- ✅ Menu lateral em Gestão Psicossocial colapsa em mobile
- ✅ Gráficos redimensionam proporcionalmente

### Design Consistente
- ✅ Paleta azul-800/slate mantida (conforme projeto original)
- ✅ Cards com `rounded-xl border border-slate-200`
- ✅ Ícones Lucide React (já instalado)
- ✅ Sem novas dependências adicionadas

### Performance
- ✅ Indicadores calculados com `useMemo` (não recalculam a cada render)
- ✅ Sem loops desnecessários
- ✅ Gráficos SVG puro (sem bibliotecas de gráficos)

---

## ⚠️ Limitações Conhecidas (Esperadas)

### Sem Dados Históricos (Para Agora)
Os seguintes indicadores mostram **0 ou "—"** porque precisam de rastreamento ao longo do tempo:
- Reavaliações (Componente da Maturidade)
- Monitoramento (Componente da Maturidade)
- Indicadores (Componente da Maturidade)
- Resultados (aba Gestão Psicossocial)
- Indicadores (aba Gestão Psicossocial)
- Relatórios (aba Gestão Psicossocial)

**Isso é intencional!** Seguindo o princípio de "nunca inventar dados".

### Funcionalidades "Em Breve"
Seções claramente marcadas como "Em Breve" com mensagem visual discreta:
- Resultados psicossociais
- Indicadores psicossociais
- Relatórios
- Configurações

### Sem Backend Real
- ✅ Todos os dados vivem em `useState` (React state)
- ✅ Recarregar a página apaga os dados (esperado, sem persistência)
- ✅ Não há autenticação, RBAC, ou auditoria persistente
- ⚠️ **Isso é conhecido e aceito como Frente A** — backend será Frente B

---

## 🔄 O Que Vem Depois (P1+)

A partir da próxima rodada, considerar:

### P1 — Próximas Melhorias (Técnicas)
- [ ] Resolver problema de token limit no App.tsx (refatorar em hooks/contexts)
- [ ] Unificar sistema de métodos genéricos com calculadoras específicas
- [ ] Adicionar campo `cargo` a `AEPEntry` (necessário para indicador "cargos sem avaliação")

### P2 — Funcionalidades Maiores (Frente A)
- [ ] Réplica em massa de postos idênticos
- [ ] Dossiê de defesa técnica auditável/exportável
- [ ] Expansão do COPSOQ II (atualmente 1 pergunta/domínio → conjunto completo)
- [ ] Integração de dados históricos (sem backend — usar IndexedDB ou localStorage)

### P3 — Frente B (Backend)
- [ ] Backend real (Node.js/Express, Nest.js ou similar)
- [ ] Banco de dados (PostgreSQL, MongoDB)
- [ ] Autenticação e RBAC
- [ ] Persistência entre sessões
- [ ] Auditoria real
- [ ] IA protegida (LLM com chave backend)
- [ ] Integrações (Power BI, SharePoint, Planner)

---

## 📞 Suporte / Dúvidas

Se houver erros de compilação após copiar os arquivos:

1. **Verifique os nomes dos arquivos** — não podem ter espaços ou caracteres especiais
2. **Verifique as extensões** — `.ts` para TypeScript puro, `.tsx` para React
3. **Limpe o cache** — em CodeSandbox, use Ctrl+Shift+Delete ou recarregue a página
4. **Copie os imports** — se tiver erro de import, copie a linha exatamente do arquivo

---

## ✅ Checklist de Validação

- ✓ Balanceamento de chaves, parênteses, colchetes
- ✓ Todos os imports encontram seus exports
- ✓ Sintaxe TypeScript/TSX válida
- ✓ Componentes recebem props corretas
- ✓ Dados reais, não inventados
- ✓ Responsivo em mobile/tablet/desktop
- ✓ Sem novas dependências

---

**Entrega validada em 3 camadas — pronta para uso!**

Data: 22/07/2026 (contexto P0)
