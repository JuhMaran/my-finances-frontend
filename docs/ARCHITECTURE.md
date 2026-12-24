# Documentação Arquitetural — My Finances

## 1. Propósito e Visão Arquitetural

O **My Finances** foi estruturado seguindo princípios de **separação de responsabilidades**, **baixo acoplamento** e **reatividade granular** (Signals + Zoneless) no Angular 22.

O objetivo central da arquitetura é permitir que todo o frontend funcione com fidelidade na **Fase 1 (Mocks + `localStorage`)** e faça a transição para a **Fase 2 (Backend Java + Spring Boot + Banco de Dados)** alterando apenas a camada de serviços, **sem reescrever componentes de página, templates HTML ou modelos**.

## 2. Arquitetura em Camadas

```text
+-------------------------------------------------------------------+
|                  CAMADA DE APRESENTAÇÃO (UI)                      |
|   app.html (Shell)  |  pages/* (6 telas)  |  shared/components/*  |
|   - Não conhece localStorage, mocks ou HttpClient                 |
|   - Apenas lê Signals e dispara intenções para os Services        |
+---------------------------------+---------------------------------+
                                  | inject() / signals / métodos
                                  v
+-------------------------------------------------------------------+
|               CAMADA DE ESTADO E APLICAÇÃO (CORE)                 |
|   core/services/* (@Service + signal + computed + effect)         |
|   core/page-title.strategy.ts                                     |
|   - Centraliza estado reativo e regras transitórias de cálculo    |
+----------------+--------------------------------+-----------------+
                 |                                |
                 v                                v
+--------------------------------+  +-------------------------------+
|    CONTRATOS DE DOMÍNIO        |  |   INFRAESTRUTURA / DADOS      |
|    core/models/*.model.ts      |  |   Fase 1: core/mocks + utils  |
|    - Espelham futuros DTOs     |  |           + localStorage      |
|      do backend Java/Spring    |  |   Fase 2: HttpClient + API    |
+--------------------------------+  +-------------------------------+
```

```mermaid
flowchart TB
    subgraph UI["Camada de Apresentação (UI)"]
        direction LR
        Shell["app.html (Shell Fixo)"]
        Pages["pages/* (6 Telas)"]
        Shared["shared/components/* (NewTransactionModal)"]
    end

    subgraph CORE["Camada de Estado e Aplicação (Core)"]
        direction LR
        Services["core/services/* (@Service + signal + computed + effect)"]
        Title["PageTitleStrategy"]
    end

    subgraph DOMAIN["Contratos de Domínio"]
        Models["core/models/*.model.ts (Interfaces / Futuros DTOs)"]
    end

    subgraph INFRA["Infraestrutura / Fonte de Dados"]
        direction LR
        Phase1["Fase 1: core/mocks + utils + localStorage"]
        Phase2["Fase 2: HttpClient + API Java Spring Boot"]
    end

    UI -->|"inject() / Signals / Ações"| CORE
    CORE -->|"Tipagem forte"| DOMAIN
    CORE -->|"Leitura e Persistência"| INFRA
    INFRA -.->|"Implementa contratos"| DOMAIN
```

- **Camada de Apresentação:** não conhece `localStorage`, arquivos de mock ou `HttpClient` — apenas lê `Signals` e dispara intenções para os serviços.
- **Camada de Estado e Aplicação:** centraliza o estado reativo, regras transitórias de cálculo e efeitos colaterais de persistência.
- **Contratos de Domínio:** interfaces puras compartilhadas entre todas as camadas e alinhadas com o futuro backend Java + Spring Boot.
- **Infraestrutura:** hoje alimentada por `core/mocks/`, `csv-reconciliation-parser` e `localStorage`; na Fase 2 será substituída por chamadas HTTP via `HttpClient`.

## 3. Topologia de Dependências entre Serviços

Para evitar dependências circulares na injeção de dependências (`DI`), os serviços mantêm direção única (`AccountsService` injeta `TransactionsService`, enquanto `TransactionsService` permanece independente na base):

```mermaid
flowchart TB
    subgraph PAGES["Páginas e Componentes (Orquestração)"]
        direction LR
        Dashboard["Dashboard"]
        TransactionsPage["Transactions"]
        Modal["NewTransactionModal"]
        AccountsPage["Accounts"]
        ReservesPage["Reserves"]
        FinancingPage["Financing"]
        ReconciliationPage["Reconciliation"]
    end

    subgraph SERVICES["Serviços Core (@Service — Grafo Acíclico)"]
        direction TB
        AccountsSvc["AccountsService"]
        TransactionsSvc["TransactionsService (Base)"]
        ReservesSvc["ReservesService"]
        FinancingSvc["FinancingService"]
        ReconciliationSvc["ReconciliationService"]

        AccountsSvc -->|"inject()"| TransactionsSvc
    end

    Dashboard --> TransactionsSvc
    Dashboard --> AccountsSvc

    TransactionsPage --> TransactionsSvc
    TransactionsPage --> AccountsSvc

    Modal --> TransactionsSvc
    Modal --> AccountsSvc

    AccountsPage --> AccountsSvc
    ReservesPage --> ReservesSvc
    FinancingPage --> FinancingSvc

    ReconciliationPage --> ReconciliationSvc
    ReconciliationPage --> TransactionsSvc
    ReconciliationPage --> AccountsSvc
```

- **`AccountsService` ➔ `TransactionsService`:** dependência unidirecional usada para derivar `balancesByAccount`, `checkingTotal` e `savingsTotal` em tempo real sem ciclos.
- **Orquestração na UI:** telas como `Dashboard`, `Transactions`, `Reconciliation` e `NewTransactionModal` combinam mais de um serviço apenas na camada de apresentação.

## 4. Fluxo Reativo de Dados (Zoneless + Signals)

Por adotar a arquitetura **Zoneless** padrão do Angular 22 com **`ChangeDetectionStrategy.OnPush`**, a atualização da interface não depende de `Zone.js`, seguindo um fluxo unidirecional:

1. **Evento na UI:** usuário cria, edita, exclui ou concilia um registro.
2. **Mutação no Serviço:** o serviço atualiza o `signal` privado (`_transactions`, `_accounts`, etc.) de forma imutável (`.update(...)`).
3. **Efeito colateral (`effect`):** o serviço persiste o novo snapshot no `localStorage`.
4. **Propagação automática (`computed`):**
   - `AccountsService.balancesByAccount`, `checkingTotal` e `savingsTotal` recalculam sob demanda.
   - `TransactionsService.incomeTotal` e `expenseTotal` recalculam sob demanda.
   - `Dashboard.cards` e `Transactions.filteredTransactions` atualizam apenas os nós de DOM afetados.

## 5. Decisões Arquiteturais (ADRs)

### ADR-01: Angular 22 Standalone, Zoneless e `OnPush` por padrão

- **Decisão:** eliminar `NgModules` e `Zone.js`, utilizando exclusivamente componentes standalone e `Signals`.
- **Justificativa:** menor bundle, detecção de mudanças previsível e alinhamento com o padrão oficial do Angular 22.

### ADR-02: Serviços Root com `@Service()` e `inject()`

- **Decisão:** adotar o decorator `@Service()` para singletons globais e injeção funcional via `inject()`.
- **Justificativa:** sintaxe enxuta, compatível com o contexto de injeção de `computed()` e `effect()`, e sem necessidade de registro manual em `app.config.ts`.
- **Convenção de nomenclatura:** classes nomeadas com sufixo `Service` (`TransactionsService`, `AccountsService`, etc.) para evitar colisão semântica e de importação com os componentes de página (`Transactions`, `Accounts`, etc.), mantendo nomes curtos de arquivo gerados pela CLI (`transactions.ts`).

### ADR-03: Um Serviço por Domínio de Negócio

- **Decisão:** dividir o estado em 5 serviços especializados em vez de um único serviço monolítico.
- **Justificativa:** espelha diretamente a organização REST do futuro backend **Java + Spring Boot** (`1 Service Angular <-> 1 @RestController Spring`).

### ADR-04: Migração da Fonte da Verdade de Cálculos para o Backend (Fase 2)

- **Situação atual (Fase 1):** `AccountsService` e `TransactionsService` calculam saldos e totais no navegador para validar fluxos com os mocks.
- **Decisão para a Fase 2:** na integração com **Java + Spring Boot**, a **fonte oficial da verdade** para saldos, agregações do Dashboard, conciliação e validações críticas será **exclusivamente o Backend + Banco de Dados**.
- **Motivação:**
  - Evita divergência de regras entre frontend e backend.
  - Evita trafegar grandes volumes históricos de transações só para somar saldos no navegador.
  - Garante integridade transacional (`@Transactional`) no banco de dados.
- **O que permanece no Frontend:** validações de formulário (UX rápida), formatação (`CurrencyPipe`), filtros visuais da listagem atual e cálculos puramente visuais (como largura `%` de barras).

### ADR-05: Padronização Global via DI (`PageTitleStrategy` e `LOCALE_ID`)

- **Decisão:** centralizar título da aba (`TitleStrategy`) e localização monetária (`pt-BR` / `BRL`) em `app.config.ts`.
- **Justificativa:** evita repetição de código nos templates e garante consistência visual em todo o aplicativo.

## 6. Estratégia de Evolução: Fase 1 (Frontend Mock) ➔ Fase 2 (Java + Spring Boot)

### 6.1 Contrato REST Previsto

| Serviço Angular         | Endpoints Previstos no Spring Boot                                                                                 |
| :---------------------- | :----------------------------------------------------------------------------------------------------------------- |
| `Dashboard`             | `GET /api/dashboard/summary`                                                                                       |
| `TransactionsService`   | `GET/POST /api/transactions`, `PUT/DELETE /api/transactions/{id}`                                                  |
| `AccountsService`       | `GET/POST /api/accounts`, `PUT/DELETE /api/accounts/{id}`                                                          |
| `ReservesService`       | `GET/POST /api/reserves`, `PUT/DELETE /api/reserves/{id}`                                                          |
| `FinancingService`      | `GET/POST /api/financings`, `PUT/DELETE /api/financings/{id}`                                                      |
| `ReconciliationService` | `GET /api/reconciliations`, `POST /api/reconciliations/import` (CSV/PDF), `POST /api/reconciliations/{id}/resolve` |

### 6.2 Impacto da Integração no Código Existente

- **Permanece intacto:** `src/app/pages/**`, `src/app/shared/**`, `src/app/core/models/**`, `src/styles/**`.
- **Alterado na Fase 2:**
  - `src/app/core/services/*.ts`: passam a injetar `HttpClient` (já provido no root por padrão no Angular 22) apontando para `environment.apiUrl` (`http://localhost:8080/api`), removendo a dependência de `localStorage` e `core/mocks/`.
  - `src/app/app.config.ts`: adição de `provideHttpClient(withInterceptors([...]))` caso sejam criados interceptors globais (tratamento de erros HTTP / autenticação JWT).
  - Importação de **PDF** na conciliação: enviada via `FormData` para processamento no backend Java.
