# Documentação Técnica — My Finances (Frontend)

## 1. Visão Geral

O **My Finances** é uma aplicação web (_Single Page Application_) para controle financeiro pessoal desenvolvida em **Angular 22**.
Na fase atual (MVP Frontend), a aplicação opera de forma independente com **dados mockados tipados** e **persistência local no navegador (`localStorage`)**, mantendo seus contratos e serviços preparados para futura integração com uma API REST em **Java + Spring Boot**.

## 2. Stack Tecnológica e Ambiente

| Item                    | Versão / Padrão                                            |
| :---------------------- | :--------------------------------------------------------- |
| **Angular**             | `22.3.4` (Standalone Components, Zoneless, `OnPush`)       |
| **Node.js**             | `v26.15.1` (LTS via `nvm`)                                 |
| **npm**                 | `11.21.3`                                                  |
| **TypeScript**          | Strict Mode                                                |
| **Estilização**         | Sass (`SCSS`) com `@use` e CSS Custom Properties (`:root`) |
| **Tipografia**          | Google Fonts (`Lora` e `Public Sans`)                      |
| **Testes Unitários**    | Vitest                                                     |
| **Localização / Moeda** | `pt-BR` / `BRL` (`CurrencyPipe`)                           |

## 3. Configuração Global da Aplicação

### 3.1 `src/index.html`

- Define `lang="pt-BR"` e `<title>My Finances</title>`.
- Carrega as fontes `Lora` (`500`, `600`) e `Public Sans` (`400`, `500`, `600`, `700`) via `<link>` com `preconnect`.
- Aponta para `public/favicon.ico`.

### 3.2 `src/app/app.config.ts`

Registra os provedores globais:

- `provideBrowserGlobalErrorListeners()`
- `provideRouter(routes)`
- `{ provide: TitleStrategy, useClass: PageTitleStrategy }` — aplica o padrão `<Título da Rota> — My Finances` automaticamente na aba do navegador.
- `registerLocaleData(localePt)` + `LOCALE_ID: 'pt-BR'` + `DEFAULT_CURRENCY_CODE: 'BRL'` — configura formatação numérica e monetária brasileira globalmente para `CurrencyPipe` e pipes nativos.

### 3.3 Estilos (`src/styles.scss` e `src/styles/`)

- `src/styles/_design-tokens.scss`: variáveis CSS globais (`:root`), paleta `--sage-*`, `--rose-*`, `--bg`, `--ink`, tipografia e espaçamentos.
- `src/styles/_global.scss`: reset CSS, layout responsivo (`.app`, `.sidebar`, `.main`, `.mobile-nav`, `.fab`), cards (`.card`, `.grid`, `.kpi`, `.tag`, `.barra`), tabelas e chips/botões.
- `src/styles.scss`: ponto único de entrada via `@use 'styles/design-tokens';` seguido de `@use 'styles/global';`.

### 3.4 Ambientes (`src/environments/`)

- `src/environments/environment.development.ts`:
  - `production: false`, `useMocks: true`, `apiUrl: 'http://localhost:8080/api'`
- `src/environments/environment.ts`:
  - `production: true`, `useMocks: false`, `apiUrl: 'https://api.seudominio.com/api'`

## 4. Contratos de Dados (`src/app/core/models/`)

### 4.1 `transaction.model.ts`

```ts
export type TransactionType = 'income' | 'expense';
export type TransactionFilter = 'all' | TransactionType;

export interface Transaction {
  id: string;
  date: string; // Formato DD/MM
  description: string;
  account: string; // Nome da conta vinculada
  amount: number; // Valor absoluto positivo
  type: TransactionType;
}
```

### 4.2 `account.model.ts`

```ts
export type AccountType = 'checking' | 'savings' | 'investment' | 'other';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance?: number; // Saldo inicial opcional
  details?: string;
}
```

### 4.3 `reserve.model.ts`

```ts
export type ReserveBarTone = 'default' | 'rose' | 'ouro';

export interface Reserve {
  id: string;
  name: string;
  kpiAmount?: number;
  targetAmount?: number;
  sixMonthsTarget?: number;
  twelveMonthsTarget?: number;
  progressPercent?: number; // Fallback para registros sem meta numérica
  barTone?: ReserveBarTone;
  subtitle?: string;
}
```

### 4.4 `financing.model.ts`

```ts
export interface Financing {
  id: string;
  name: string;
  amount: number;
  details: string;
}
```

### 4.5 `reconciliation.model.ts`

```ts
export interface Reconciliation {
  id: string;
  date: string; // Formato DD/MM
  description: string;
  amount: number;
  categoryHint: string;
}
```

## 5. Serviços e Regras de Negócio (`src/app/core/services/`)

Todos os serviços utilizam o decorator **`@Service()`** (Angular 22), encapsulam o estado em `signal()` privado, expõem leitura via `.asReadonly()`, derivam indicadores com `computed()` e sincronizam automaticamente com o `localStorage` via `effect()`.

### 5.1 `TransactionsService` (`transactions.ts`)

- **Chave `localStorage`:** `my-finances:transactions`
- **Sinais expostos:** `transactions`, `isModalOpen`, `editingTransaction`
- **Computeds:** `incomeTotal`, `expenseTotal`, `monthlyBalance` (`incomeTotal - expenseTotal`)
- **Operações:** `openNewModal()`, `openEditModal(tx)`, `closeNewModal()`, `addTransaction(input)`, `updateTransaction(id, input)`, `removeTransaction(id)`, `resetDemoData()`

### 5.2 `AccountsService` (`accounts.ts`)

- **Chave `localStorage`:** `my-finances:accounts`
- **Dependência:** injeta `TransactionsService`
- **Sinais e Computeds:**
  - `accounts`
  - `balancesByAccount`: calcula `(account.balance ?? 0) + entradas - saídas` por conta a partir de `transactionsService.transactions()`
  - `checkingTotal`: soma dos saldos calculados de contas `type === 'checking'`
  - `savingsTotal`: soma dos saldos calculados de contas `type === 'savings' || type === 'investment'`
- **Operações:** `addAccount(input)`, `updateAccount(id, input)`, `removeAccount(id)`, `resetDemoData()`, além de `normalizeAccount()` no carregamento para compatibilidade com estruturas anteriores salvas no `localStorage`.

### 5.3 `ReservesService` (`reserves.ts`)

- **Chave `localStorage`:** `my-finances:reserves`
- **Sinais expostos:** `reserves`
- **Operações:** `addReserve(input)`, `updateReserve(id, input)`, `removeReserve(id)`, `resetDemoData()`

### 5.4 `FinancingService` (`financing.ts`)

- **Chave `localStorage`:** `my-finances:financing`
- **Sinais e Computeds:** `financings`, `totalAmount`
- **Operações:** `addFinancing(input)`, `updateFinancing(id, input)`, `removeFinancing(id)`, `resetDemoData()`

### 5.5 `ReconciliationService` (`reconciliation.ts`)

- **Chave `localStorage`:** `my-finances:reconciliation`
- **Sinais expostos:** `pendingItems`
- **Operações:** `addImportedItems(inputs)`, `markResolved(id)`, `resetDemoData()`

## 6. Utilitário de Importação CSV (`src/app/core/utils/csv-reconciliation-parser.ts`)

A função pura `parseReconciliationCsv(csvText: string): Omit<Reconciliation, 'id'>[]`:

- Remove BOM UTF-8 (`\uFEFF`) gerado por exportações do Excel.
- Detecta automaticamente o delimitador por linha (`;` ou `,`) respeitando campos entre aspas (`"..."`).
- Ignora cabeçalhos e linhas inválidas/zeradas.
- Converte valores monetários em formato brasileiro (`R$ 1.250,50`, `-28,50`) ou internacional (`-24.90`, `120.00`) para `number`.
- Normaliza datas `YYYY-MM-DD`, `DD/MM/YYYY` e `DD/MM` para `DD/MM`.
- Infere `categoryHint` pelo sinal (`CSV · Sugestão: Saída` para negativos e `CSV · Sugestão: Entrada` para positivos).

## 7. Roteamento e Páginas (`src/app/app.routes.ts` e `src/app/pages/`)

| Rota              | Componente       | Funcionalidades Técnicas                                                                                                                                                                                        |
| :---------------- | :--------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/dashboard`      | `Dashboard`      | Exibe 4 KPIs reativos (`Saldo em Conta Corrente`, `Poupança`, `Entradas`, `Saídas`) via `computed()`.                                                                                                           |
| `/transactions`   | `Transactions`   | Listagem reativa, filtros combinados (tipo + busca textual + conta), abertura do modal em criação/edição e exclusão por linha.                                                                                  |
| `/accounts`       | `Accounts`       | CRUD completo com Reactive Forms (`NonNullableFormBuilder`), exibição do saldo calculado por movimentações e categorização por `AccountType`.                                                                   |
| `/reserves`       | `Reserves`       | CRUD completo com cálculo automático de progresso (`getProgressInfo`: degrau de 6 meses ➔ 12 meses ➔ meta geral ➔ fallback) e barras temáticas (`default`, `rose`, `ouro`).                                     |
| `/financing`      | `Financing`      | CRUD completo de contratos com Reactive Forms e estado vazio restaurável.                                                                                                                                       |
| `/reconciliation` | `Reconciliation` | Leitura assíncrona de `.csv` (`file.text()`), aviso informativo para `.pdf`, seletor de conta de destino por pendência, classificação (`+ Entrada`, `- Saída`, `Ignorar`) e restauração de pendências de teste. |

### Componente Compartilhado: `NewTransactionModal` (`src/app/shared/components/new-transaction-modal/`)

- Renderizado condicionalmente em `app.html` (`@if (isModalOpen())`).
- Suporta modo **criação** e **edição**, convertendo datas entre `DD/MM` e `YYYY-MM-DD` (`<input type="date">`).
- Popula as opções de conta dinamicamente via `AccountsService`, preservando nomes legados durante edição (`accountOptions`).

## 8. Comandos de Verificação

```powershell
# Executar servidor local
ng serve

# Executar todos os testes unitários uma única vez
ng test --watch=false

# Gerar build de produção em dist/
ng build
```
