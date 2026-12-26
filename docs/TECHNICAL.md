# Documentação Técnica — My Finances (Frontend)

## 1. Visão Geral

O **My Finances** é uma aplicação web (_Single Page Application_) para controle financeiro pessoal desenvolvida em **Angular 22**, integrada via **HTTP (`HttpClient`)** com a API REST **`my-finances-api`** (Java 25 + Spring Boot 4.2.1 + MySQL 8.4).

Toda a camada de mocks locais (`core/mocks/`), parser CSV local (`core/utils/`) e persistência em `localStorage` foi substituída por comunicação real com o backend.

---

## 2. Stack Tecnológica e Ambiente

| Item                    | Versão / Padrão                                                                             |
| :---------------------- | :------------------------------------------------------------------------------------------ |
| **Angular**             | `22.3.4` (Standalone Components, Zoneless, `OnPush`)                                        |
| **Node.js**             | `v26.15.1` (LTS via `nvm`)                                                                  |
| **npm**                 | `11.21.3`                                                                                   |
| **TypeScript**          | Strict Mode                                                                                 |
| **Comunicação HTTP**    | `HttpClient` (provido globalmente no root no Angular 22, via Fetch API)                     |
| **Estilização**         | Sass (`SCSS`) com `@use` e CSS Custom Properties (`:root`)                                  |
| **Tipografia**          | Google Fonts (`Lora` e `Public Sans`)                                                       |
| **Testes Unitários**    | Vitest                                                                                      |
| **Localização / Moeda** | `pt-BR` / `BRL` (`CurrencyPipe` e `DatePipe`)                                               |
| **Backend Integrado**   | `my-finances-api` (Spring Boot `4.2.1`, Java `25`, MySQL `8.4`, Flyway, Apache POI `5.5.1`) |

---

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
- `registerLocaleData(localePt)` + `LOCALE_ID: 'pt-BR'` + `DEFAULT_CURRENCY_CODE: 'BRL'` — configura formatação numérica, de datas e monetária brasileira globalmente para `CurrencyPipe` e `DatePipe`.

### 3.3 Estilos (`src/styles.scss` e `src/styles/`)

- `src/styles/_design-tokens.scss`: variáveis CSS globais (`:root`), paleta `--sage-*`, `--rose-*`, `--bg`, `--ink`, tipografia e espaçamentos.
- `src/styles/_global.scss`: reset CSS, layout responsivo (`.app`, `.sidebar`, `.main`, `.mobile-nav`, `.fab`), cards (`.card`, `.grid`, `.kpi`, `.tag`, `.barra`), tabelas e chips/botões.
- `src/styles.scss`: ponto único de entrada via `@use 'styles/design-tokens';` seguido de `@use 'styles/global';`.

### 3.4 Ambientes (`src/environments/`)

- `src/environments/environment.development.ts` (usado automaticamente no `ng serve` via `fileReplacements`):
  - `production: false`, `apiUrl: 'http://localhost:8080/api'`
- `src/environments/environment.ts` (produção):
  - `production: true`, `apiUrl: 'https://api.seudominio.com/api'`

---

## 4. Contratos de Dados (`src/app/core/models/`)

Todos os modelos espelham exatamente os `Response` e `Request` DTOs do backend Java (`Long` ➔ `number`, `LocalDate` ➔ `string` no formato ISO `YYYY-MM-DD`).

### 4.1 `dashboard.model.ts`

```ts
export interface DashboardSummary {
  checkingTotal: number;
  savingsTotal: number;
  incomeTotal: number;
  expenseTotal: number;
}
```

### 4.2 `transaction.model.ts`

```ts
export type TransactionType = 'income' | 'expense';
export type TransactionFilter = 'all' | TransactionType;

export interface Transaction {
  id: number;
  transactionDate: string; // YYYY-MM-DD
  description: string;
  accountId: number;
  accountName: string;
  amount: number;
  type: TransactionType;
}

export interface TransactionRequest {
  transactionDate: string; // YYYY-MM-DD
  description: string;
  accountId: number;
  amount: number;
  type: TransactionType;
}
```

### 4.3 `account.model.ts`

```ts
export type AccountType = 'checking' | 'savings' | 'investment' | 'other';

export interface Account {
  id: number;
  name: string;
  type: AccountType;
  balance?: number | null; // Saldo inicial opcional
  currentBalance: number; // Saldo calculado no backend (balance + entradas - saídas)
  details?: string | null;
}

export interface AccountRequest {
  name: string;
  type: AccountType;
  balance?: number | null;
  details?: string | null;
}
```

### 4.4 `reserve.model.ts`

```ts
export type ReserveBarTone = 'default' | 'rose' | 'ouro';

export interface Reserve {
  id: number;
  name: string;
  kpiAmount?: number | null;
  targetAmount?: number | null;
  sixMonthsTarget?: number | null;
  twelveMonthsTarget?: number | null;
  progressPercent?: number | null; // Calculado no servidor
  barTone: ReserveBarTone;
  subtitle?: string | null;
}

export interface ReserveRequest {
  name: string;
  kpiAmount?: number | null;
  targetAmount?: number | null;
  sixMonthsTarget?: number | null;
  twelveMonthsTarget?: number | null;
  barTone: ReserveBarTone;
  subtitle?: string | null;
}
```

### 4.5 `financing.model.ts`

```ts
export interface Financing {
  id: number;
  name: string;
  amount: number;
  details?: string | null;
}

export interface FinancingRequest {
  name: string;
  amount: number;
  details?: string | null;
}
```

### 4.6 `reconciliation.model.ts`

```ts
export type ReconciliationStatus = 'pending' | 'reconciled' | 'ignored';

export interface Reconciliation {
  id: number;
  itemDate: string; // YYYY-MM-DD
  description: string;
  amount: number;
  categoryHint?: string | null;
  status: ReconciliationStatus;
  transactionId?: number | null;
}
```

---

## 5. Serviços e Integração HTTP (`src/app/core/services/`)

Todos os serviços utilizam o decorator **`@Service()`** (Angular 22), injetam `HttpClient`, convertem os `Observable`s com `firstValueFrom`, encapsulam o estado em `signal()` privado e expõem leitura via `.asReadonly()`.

### 5.1 `DashboardService` (`dashboard.ts`)

- **Endpoint base:** `${environment.apiUrl}/dashboard`
- **Sinal exposto:** `summary` (`DashboardSummary`)
- **Operação:** `loadSummary()` (`GET /api/dashboard/summary`)

### 5.2 `TransactionsService` (`transactions.ts`)

- **Endpoint base:** `${environment.apiUrl}/transactions`
- **Dependências:** `HttpClient`, `AccountsService`, `DashboardService`
- **Sinais expostos:** `transactions`, `isModalOpen`, `editingTransaction`
- **Operações:**
  - `loadTransactions()` (`GET /api/transactions`)
  - `openNewModal()`, `openEditModal(tx)`, `closeNewModal()`
  - `addTransaction(input)` (`POST /api/transactions` + atualização sincronizada)
  - `updateTransaction(id, input)` (`PUT /api/transactions/{id}` + atualização sincronizada)
  - `removeTransaction(id)` (`DELETE /api/transactions/{id}` + atualização sincronizada)
  - `refreshAll()`: recarrega em paralelo `loadTransactions()`, `accountsService.loadAccounts()` e `dashboardService.loadSummary()`.

### 5.3 `AccountsService` (`accounts.ts`)

- **Endpoint base:** `${environment.apiUrl}/accounts`
- **Dependências:** `HttpClient`, `DashboardService`
- **Sinal exposto:** `accounts`
- **Operações:**
  - `loadAccounts()` (`GET /api/accounts`)
  - `addAccount(input)` (`POST /api/accounts` + recarrega contas e resumo do dashboard)
  - `updateAccount(id, input)` (`PUT /api/accounts/{id}` + recarrega contas e resumo)
  - `removeAccount(id)` (`DELETE /api/accounts/{id}` + recarrega contas e resumo)

### 5.4 `ReservesService` (`reserves.ts`)

- **Endpoint base:** `${environment.apiUrl}/reserves`
- **Sinal exposto:** `reserves`
- **Operações:** `loadReserves()`, `addReserve(input)`, `updateReserve(id, input)`, `removeReserve(id)` (`GET/POST/PUT/DELETE /api/reserves`)

### 5.5 `FinancingService` (`financing.ts`)

- **Endpoint base:** `${environment.apiUrl}/financings`
- **Sinal exposto:** `financings`
- **Operações:** `loadFinancings()`, `addFinancing(input)`, `updateFinancing(id, input)`, `removeFinancing(id)` (`GET/POST/PUT/DELETE /api/financings`)

### 5.6 `ReconciliationService` (`reconciliation.ts`)

- **Endpoint base:** `${environment.apiUrl}/reconciliations`
- **Dependências:** `HttpClient`, `TransactionsService`, `AccountsService`, `DashboardService`
- **Sinal exposto:** `pendingItems`
- **Operações:**
  - `loadPending()` (`GET /api/reconciliations`)
  - `importCsv(file: File)` (`POST /api/reconciliations/import` com `FormData` contendo campo `file`)
  - `resolve(id, accountId, type)` (`POST /api/reconciliations/{id}/resolve` + recarrega pendências, transações, contas e dashboard)
  - `ignore(id)` (`POST /api/reconciliations/{id}/ignore` + recarrega pendências)

---

## 6. Upload e Processamento de Extratos na Conciliação

O parsing deixou de rodar localmente no navegador (`core/utils/` foi removido) e passou para o backend (`StatementReconciliationParser` no Spring Boot):

- O `<input type="file" accept=".xlsx,.csv,.pdf">` envia o arquivo diretamente via `FormData` para `/api/reconciliations/import`.
- O backend processa tanto planilhas **`.xlsx`** (ex.: fatura direta do Itaú, via Apache POI) quanto **`.csv`**, identificando automaticamente cabeçalhos e colunas e ignorando resumos/avisos.
- Em caso de erro (como envio de `.pdf`, ainda não suportado), o componente `Reconciliation` lê `HttpErrorResponse.error.message` retornado pelo `GlobalExceptionHandler` e exibe o feedback visual ao usuário.

---

## 7. Roteamento e Páginas (`src/app/app.routes.ts` e `src/app/pages/`)

| Rota              | Componente       | Funcionalidades Técnicas                                                                                                                                                                                                        |
| :---------------- | :--------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/dashboard`      | `Dashboard`      | Carrega `DashboardService.loadSummary()` em `ngOnInit()` e exibe os 4 KPIs (`Saldo em Conta Corrente`, `Poupança`, `Entradas`, `Saídas`) via `computed()`.                                                                      |
| `/transactions`   | `Transactions`   | Listagem reativa do MySQL, formatação de `transactionDate` com `DatePipe` (`dd/MM/yyyy`, timezone `UTC`), filtros combinados (tipo + busca textual + `accountId`), edição via `NewTransactionModal` e exclusão.                 |
| `/accounts`       | `Accounts`       | CRUD completo com `ReactiveFormsModule`, exibição do `currentBalance` calculado pelo servidor, categorização por `AccountType` e tratamento visual de erro ao tentar excluir conta com lançamentos vinculados (`409 Conflict`). |
| `/reserves`       | `Reserves`       | CRUD completo com `progressPercent` calculado pelo backend, exibição da legenda de degrau (`6 meses` / `12 meses` / `meta geral`), checagens `!= null` para valores anuláveis e barras temáticas (`default`, `rose`, `ouro`).   |
| `/financing`      | `Financing`      | CRUD completo de contratos com `ReactiveFormsModule`.                                                                                                                                                                           |
| `/reconciliation` | `Reconciliation` | Upload multipart `.xlsx`/`.csv`/`.pdf`, feedback de importação, seletor de conta de destino por `accountId`, formatação de `itemDate` com `DatePipe` (`UTC`), ações `+ Entrada`, `- Saída` e `Ignorar`.                         |

### Componente Compartilhado: `NewTransactionModal` (`src/app/shared/components/new-transaction-modal/`)

- Renderizado condicionalmente em `app.html` (`@if (isModalOpen())`).
- Suporta modo **criação** e **edição** utilizando `transactionDate` no formato ISO (`YYYY-MM-DD`, nativo do `<input type="date">`) e `accountId` (`[ngValue]="account.id"`).
- Usa `effect()` no construtor para selecionar automaticamente a primeira conta assim que o carregamento assíncrono de `AccountsService` conclui.
- Aguarda a conclusão da requisição HTTP (`await`) antes de fechar o modal.

---

## 8. Comandos de Verificação

```powershell
# Executar servidor local (http://localhost:4200/)
ng serve

# Executar testes unitários
ng test --watch=false

# Gerar build de produção em dist/
ng build
```
