# My Finances — Frontend

Aplicação web de controle financeiro pessoal construída com **Angular 22**, utilizando arquitetura modular preparada para futura integração com backend em **Java + Spring Boot** e banco de dados.

Na fase atual (**Fase 1 — Frontend**), a aplicação opera com **dados mockados tipados**, **leitura real de extratos `.csv`** e **persistência automática no `localStorage`** do navegador.

## Documentação Complementar

- **[Documentação Técnica (`docs/TECHNICAL.md`)](docs/TECHNICAL.md)** — Stack, contratos de dados (`models`), serviços, parser CSV, rotas e comandos.
- **[Documentação Arquitetural (`docs/ARCHITECTURE.md`)](docs/ARCHITECTURE.md)** — Camadas, fluxo reativo (Zoneless + Signals), grafo de dependências, ADRs e plano de integração com Spring Boot.

## Tecnologias Utilizadas

- **Framework:** Angular `22.3.4` (Standalone Components, **Zoneless**, `ChangeDetectionStrategy.OnPush`)
- **Reatividade e Estado:** Signals (`signal`, `computed`, `effect`) e `@Service()` + `inject()`
- **Linguagem:** TypeScript (Strict Mode)
- **Formulários:** Reactive Forms (`NonNullableFormBuilder`, `Validators`)
- **Estilização:** Sass (`SCSS`) com `@use`, Design Tokens em `:root` (`_design-tokens.scss`) e estilos globais (`_global.scss`)
- **Internacionalização:** `LOCALE_ID: 'pt-BR'` · `DEFAULT_CURRENCY_CODE: 'BRL'` · `CurrencyPipe`
- **Fontes:** Google Fonts (`Lora` e `Public Sans`)
- **Testes:** Vitest
- **Runtime:** Node.js `v26.15.1` (LTS) · npm `11.21.3`

## Pré-requisitos e Como Executar

### Pré-requisitos

- **Node.js:** `^22.22.3`, `^24.15.0` ou `>=26.0.0`
- **Angular CLI:** `v22` (`npm install -g @angular/cli@22`)

### Comandos

```powershell
# Instalar dependências
npm install

# Rodar servidor de desenvolvimento (http://localhost:4200/)
ng serve

# Executar testes unitários (execução única)
ng test --watch=false

# Gerar build de produção (pasta dist/)
ng build
```

## Funcionalidades Implementadas

### Navegação e Padrões Globais

- Layout responsivo com barra lateral (`.sidebar`), menu mobile (`.mobile-nav`) e botão flutuante global **`.fab` (`+`)**.
- Títulos dinâmicos na aba do navegador via `PageTitleStrategy` (`<Página> — My Finances`).
- Formatação monetária brasileira (`R$ 1.234,56`) configurada globalmente.

### Dashboard (`/dashboard`)

- 4 indicadores reativos atualizados em tempo real a partir dos Lançamentos e Contas:
  - **Saldo em Conta Corrente** (`type === 'checking'`)
  - **Poupança** (`type === 'savings' || type === 'investment'`)
  - **Entradas** (soma de todos os lançamentos de entrada)
  - **Saídas** (soma de todos os lançamentos de saída)

### Lançamentos (`/transactions`) e Modal Global

- Cadastro e edição pelo **`NewTransactionModal`** (aberto pelo `.fab`, `+ Novo lançamento` ou botão **Editar** na tabela).
- Exclusão por linha com atualização imediata do Dashboard e do `localStorage`.
- Filtros combinados por **Tipo** (`Todos`, `Entradas`, `Saídas`), **Busca por descrição** e **Conta**.

### Contas (`/accounts`)

- CRUD completo (criar, editar, excluir e restaurar mocks).
- Categorização por `AccountType` (`Conta Corrente`, `Poupança`, `Investimento / Caixinha`, `Outra`).
- Saldo calculado automaticamente por `(saldo inicial opcional) + entradas - saídas`.

### Reservas (`/reserves`)

- CRUD completo de metas financeiras e fundos de reserva.
- Cálculo automático da porcentagem da barra de progresso (degrau de 6 meses ➔ 12 meses ➔ meta geral) com temas visuais (`default`, `rose`, `ouro`).

### Financiamentos (`/financing`)

- CRUD completo de contratos de financiamento e acompanhamento de parcelas.

### Conciliação (`/reconciliation`)

- **Leitura real de arquivos `.csv`:** detecta delimitadores `;` ou `,`, trata formato numérico BR/US (`R$ 1.250,50`, `-28,50`), normaliza datas para `DD/MM` e sugere Entrada/Saída pelo sinal.
- Seleção dinâmica da **conta de destino** por item (via `AccountsService`).
- Ações **`+ Entrada`** e **`- Saída`** (gerando lançamentos reais no `TransactionsService`), **`Ignorar`** e **Restaurar pendências de teste**.
- Aviso informativo para arquivos `.pdf` (processamento previsto para o backend Java).

## Estrutura Resumida

```text
my-finances/
├── docs/
│   ├── ARCHITECTURE.md
│   └── TECHNICAL.md
├── public/
│   └── favicon.ico
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── mocks/             # Dados iniciais de teste
│   │   │   ├── models/            # Interfaces TypeScript (espelham futuros DTOs)
│   │   │   ├── services/          # Serviços por domínio (@Service + Signals + localStorage)
│   │   │   ├── utils/             # Parser CSV (csv-reconciliation-parser.ts)
│   │   │   └── page-title.strategy.ts
│   │   ├── pages/                 # accounts, dashboard, financing, reconciliation, reserves, transactions
│   │   ├── shared/components/     # new-transaction-modal
│   │   ├── app.config.ts
│   │   ├── app.html
│   │   ├── app.routes.ts
│   │   └── app.ts
│   ├── environments/              # environment.ts e environment.development.ts
│   ├── styles/                    # _design-tokens.scss e _global.scss
│   ├── index.html
│   └── styles.scss
├── AGENTS.md
├── angular.json
└── package.json
```

## Persistência Local (`localStorage`)

Os dados ficam salvos automaticamente no navegador nas chaves:
`my-finances:accounts`, `my-finances:financing`, `my-finances:reconciliation`, `my-finances:reserves` e `my-finances:transactions`.

> Para voltar aos dados iniciais dos mocks, abra o DevTools (`F12`) ➔ **Application** ➔ **Local Storage** ➔ `http://localhost:4200`, remova as chaves e recarregue a página (`F5`).

## Roadmap

- [x] **Fase 1 — Frontend (Angular 22):** Protótipo migrado, rotas, CRUDs, leitor de CSV, cálculo de saldos via Signals, `localStorage` e documentação.
- [ ] **Fase 2 — Backend (Java + Spring Boot + Banco de Dados):** Modelagem JPA, migrations, API REST, validações, cálculos oficiais no servidor e parser de extratos PDF/CSV.
- [ ] **Fase 3 — Integração Frontend ↔ Backend:** Substituição de `core/mocks/` e `localStorage` por chamadas via `HttpClient` consumindo `environment.apiUrl`.
