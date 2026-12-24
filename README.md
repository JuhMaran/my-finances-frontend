# My Finances

Aplicação web de controle financeiro pessoal construída com **Angular 22**, utilizando arquitetura modular preparada para futura integração com backend em **Java + Spring Boot** e banco de dados.

Atualmente, o frontend opera de forma autônoma com **dados mockados tipados** e **persistência automática no `localStorage`** do navegador.

## Tecnologias e Padrões Utilizados

- **Framework:** Angular `22.3.4` (Standalone Components, arquitetura **Zoneless**, `ChangeDetectionStrategy.OnPush`)
- **Runtime / Gerenciador:** Node.js `v26.15.1` (LTS) · npm `11.21.3`
- **Linguagem:** TypeScript (Strict Mode)
- **Reatividade:** Angular Signals (`signal`, `computed`, `effect`)
- **Injeção de Dependências:** `@Service()` (Angular 22) + `inject()`
- **Controle de Fluxo:** `@if`, `@for` (com `track` e `@empty`)
- **Formulários:** Reactive Forms (`ReactiveFormsModule`, `NonNullableFormBuilder`, `Validators`)
- **Roteamento:** Angular Router (`provideRouter`, `RouterLink`, `RouterLinkActive`, `TitleStrategy`)
- **Estilização:** Sass (`SCSS`) com `@use`, Design Tokens em `:root` (`_design-tokens.scss`) e estilos globais (`_global.scss`)
- **Internacionalização:** `LOCALE_ID: 'pt-BR'` · `DEFAULT_CURRENCY_CODE: 'BRL'` · `CurrencyPipe`
- **Fontes:** Google Fonts (`Lora` e `Public Sans`)
- **Testes:** Vitest (`13 arquivos / 14 testes passando`)

## Pré-requisitos e Execução

### Pré-requisitos

- **Node.js:** `^22.22.3`, `^24.15.0` ou `>=26.0.0` (em uso: `v26.15.1`)
- **Angular CLI:** `v22` (`npm install -g @angular/cli@22`)

### Comandos principais

```powershell
# Instalar dependências (caso clone o repositório)
npm install

# Iniciar servidor de desenvolvimento
ng serve
# Acesse: http://localhost:4200/

# Executar testes unitários (uma única execução)
ng test --watch=false

# Gerar build de produção
ng build
```

## Estrutura do Projeto

```text
my-finances/
├── public/
│   └── favicon.ico                        # Ícone da aplicação
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── mocks/                     # Dados iniciais de teste (substituídos pela API no futuro)
│   │   │   │   ├── accounts.mock.ts
│   │   │   │   ├── financing.mock.ts
│   │   │   │   ├── reconciliation.mock.ts
│   │   │   │   ├── reserves.mock.ts
│   │   │   │   └── transactions.mock.ts
│   │   │   ├── models/                    # Interfaces TypeScript (equivalentes aos DTOs do Java)
│   │   │   │   ├── account.model.ts
│   │   │   │   ├── financing.model.ts
│   │   │   │   ├── reconciliation.model.ts
│   │   │   │   ├── reserve.model.ts
│   │   │   │   └── transaction.model.ts
│   │   │   ├── services/                  # Serviços por domínio (@Service + Signals + localStorage)
│   │   │   │   ├── accounts.ts / .spec.ts
│   │   │   │   ├── financing.ts / .spec.ts
│   │   │   │   ├── reconciliation.ts / .spec.ts
│   │   │   │   ├── reserves.ts / .spec.ts
│   │   │   │   └── transactions.ts / .spec.ts
│   │   │   └── page-title.strategy.ts     # Estratégia global de títulos (<Página> — My Finances)
│   │   ├── pages/
│   │   │   ├── accounts/                  # Página Contas
│   │   │   ├── dashboard/                 # Página Dashboard
│   │   │   ├── financing/                 # Página Financiamentos
│   │   │   ├── reconciliation/            # Página Conciliação
│   │   │   ├── reserves/                  # Página Reservas
│   │   │   └── transactions/              # Página Lançamentos
│   │   ├── shared/
│   │   │   └── components/
│   │   │       └── new-transaction-modal/ # Modal reutilizável de cadastro de lançamento
│   │   ├── app.config.ts                  # Providers globais (Router, TitleStrategy, pt-BR, BRL)
│   │   ├── app.html                       # Shell fixo (Sidebar, RouterOutlet, FAB, MobileNav, Modal)
│   │   ├── app.routes.ts                  # Mapa de rotas
│   │   ├── app.scss
│   │   ├── app.spec.ts                    # Testes unitários do shell principal
│   │   └── app.ts
│   ├── environments/
│   │   ├── environment.development.ts     # Variáveis de desenvolvimento (apiUrl localhost:8080)
│   │   └── environment.ts                 # Variáveis de produção
│   ├── styles/
│   │   ├── _design-tokens.scss            # Paleta de cores (--sage-*, --rose-*), fontes e variáveis
│   │   └── _global.scss                   # Reset, layout e classes utilitárias (.card, .grid, .kpi, etc.)
│   ├── index.html                         # HTML base (pt-BR, Google Fonts, favicon)
│   ├── main.ts
│   └── styles.scss                        # Entrada global (@use 'styles/design-tokens' e 'styles/global')
├── AGENTS.md                              # Guia de padrões Angular 22 para assistentes no VS Code
├── angular.json
└── package.json
```

## Mapa de Rotas

| Rota                        | Página / Componente | Título na Aba                  | Origem no Protótipo   |
| :-------------------------- | :------------------ | :----------------------------- | :-------------------- |
| `/dashboard` _(padrão `/`)_ | `Dashboard`         | `Dashboard — My Finances`      | `index.html`          |
| `/transactions`             | `Transactions`      | `Lançamentos — My Finances`    | `lancamentos.html`    |
| `/accounts`                 | `Accounts`          | `Contas — My Finances`         | `contas.html`         |
| `/reserves`                 | `Reserves`          | `Reservas — My Finances`       | `reservas.html`       |
| `/financing`                | `Financing`         | `Financiamentos — My Finances` | `financiamentos.html` |
| `/reconciliation`           | `Reconciliation`    | `Conciliação — My Finances`    | `conciliacao.html`    |

## Operações Realizadas com Sucesso pelo Sistema

### 1. Navegação, Layout e Padronização Global

- **Navegação SPA (Single Page Application):** alternância entre todas as 6 páginas sem recarregamento do navegador, com destaque automático do item ativo (`.ativo`) na barra lateral (`.sidebar`) e no menu móvel (`.mobile-nav`).
- **Títulos dinâmicos:** atualização automática do título da aba do navegador via `PageTitleStrategy`.
- **Formatação monetária automática:** valores numéricos formatados globalmente no padrão brasileiro (`R$ 1.234,56`) através de `LOCALE_ID: 'pt-BR'` e `DEFAULT_CURRENCY_CODE: 'BRL'`.

### 2. Dashboard (`/dashboard`)

- **Cálculo reativo de indicadores (`computed()`):**
  - **Entradas:** soma automática de todos os lançamentos com `type === 'income'` vindos do `TransactionsService`.
  - **Saídas:** soma automática de todos os lançamentos com `type === 'expense'` vindos do `TransactionsService`.
  - **Saldo do mês:** cálculo automático `Entradas - Saídas`.
  - **Poupança:** soma dinâmica das contas marcadas com `includeInSavings: true` no `AccountsService`.
- **Atualização em tempo real:** ao cadastrar, excluir ou conciliar um lançamento, os cards do Dashboard recalculam imediatamente sem recarregar a página.

### 3. Lançamentos (`/transactions`) e Modal de Novo Lançamento

- **Listagem dinâmica:** renderização dos lançamentos persistidos no `TransactionsService` com distinção visual de entradas (`.positivo`) e saídas (`.negativo`).
- **Filtros reativos:** alternância instantânea entre **Todos**, **Entradas** e **Saídas** usando `signal()` + `computed()`.
- **Cadastro de novo lançamento (`NewTransactionModal`):**
  - Abertura global a partir do botão flutuante **`.fab` (`+`)** (disponível em qualquer tela) ou do botão **`+ Novo lançamento`** na página de Lançamentos.
  - Seleção de tipo (**Saída** / **Entrada**).
  - Validações reativas com feedback visual (descrição mínima de 2 caracteres, valor maior que `0,01`, data e conta obrigatórias).
  - Lista de contas populada dinamicamente a partir do `AccountsService`.
  - Conversão automática da data do formato HTML (`YYYY-MM-DD`) para `DD/MM`.
  - Geração de identificador único (`crypto.randomUUID()`), inserção no topo da lista e fechamento automático do modal.
- **Exclusão de lançamentos:** botão **Excluir** em cada linha da tabela (`TransactionsService.removeTransaction(id)`), atualizando imediatamente a tabela, o `localStorage` e os totais do Dashboard.

### 4. Contas (`/accounts`)

- Listagem dinâmica das contas bancárias (`AccountsService`), exibindo saldo em formato KPI quando informado e status/detalhes da conta.
- Identificação de contas participantes do total de Poupança (`includeInSavings`).

### 5. Reservas (`/reserves`)

- Listagem dinâmica de metas e fundos financeiros (`ReservesService`).
- Exibição condicional de metas (6 e 12 meses), KPI de saldo e barras de progresso com largura dinâmica (`[style.width.%]`) e variações visuais (`default`, `rose` e `ouro`).

### 6. Financiamentos (`/financing`)

- Listagem dinâmica de contratos de financiamento (`FinancingService`) com valores formatados em `BRL` e detalhes de prazo/parcelas.

### 7. Conciliação (`/reconciliation`)

- **Seleção de extrato:** botão para seleção de arquivo `.pdf` ou `.csv` com exibição dinâmica do nome do arquivo selecionado.
- **Resolução e classificação de pendências:** listagem de itens a classificar (`ReconciliationService`) com ações **`+ Entrada`**, **`- Saída`** (gerando lançamentos reais no `TransactionsService`) e **`Ignorar`**, persistindo tudo no `localStorage`.
- **Estado vazio (`@empty`) e restauração:** exibição automática de mensagem informativa quando todas as pendências são conciliadas, com botão **Restaurar pendências de teste** (`resetDemoData()`).

### 8. Persistência Local Automática (`localStorage`) e Qualidade

Todos os 5 serviços mantêm seus dados sincronizados automaticamente com o navegador via `effect()`:

| Serviço                 | Chave no `localStorage`      |
| :---------------------- | :--------------------------- |
| `AccountsService`       | `my-finances:accounts`       |
| `FinancingService`      | `my-finances:financing`      |
| `ReconciliationService` | `my-finances:reconciliation` |
| `ReservesService`       | `my-finances:reserves`       |
| `TransactionsService`   | `my-finances:transactions`   |

- **Suíte de testes unitários:** `13` arquivos de teste / `14` testes passando no Vitest (`ng test --watch=false`).
- **Ambientes configurados:** `src/environments/` preparado para alternar entre mocks locais e API Spring Boot (`http://localhost:8080/api`).

> **Como restaurar os dados iniciais de teste (Mocks):**
> Abra o DevTools (`F12`) ➔ **Application** ➔ **Local Storage** ➔ `http://localhost:4200`, apague a chave desejada (ou todas) e recarregue a página (`F5`).

## Próximos Passos Planejados

- [x] Exposição de botão **Excluir** na tabela de Lançamentos (`TransactionsService.removeTransaction(id)`).
- [x] Botão para restaurar dados de demonstração (`resetDemoData()`) na Conciliação.
- [x] Configuração de `environments/` para futura integração com Java + Spring Boot.
- [x] Validação completa da suíte de testes unitários (`13/13` passando).
- [x] Integração da ação **Conciliar** (`+ Entrada` / `- Saída`) gerando lançamento real no `TransactionsService`.
- [ ] Seleção dinâmica da conta de destino na Conciliação (integrando `AccountsService`).
- [ ] Criação de formulários de cadastro/edição para Contas, Reservas e Financiamentos.
- [ ] Desenvolvimento da API REST em **Java + Spring Boot + Banco de Dados** e substituição dos arquivos `core/mocks/` e `localStorage` por chamadas via `HttpClient`.

---

### 1. Funcionalidades no Frontend Atual

#### Conciliação (`/reconciliation`)

- **Seletor de conta de destino:** escolher dinamicamente a conta (via `AccountsService`) antes de clicar em `+ Entrada` ou `- Saída`, em vez de lançar sempre em _Itaú — Conta Corrente_.
- **Leitura real de extrato CSV:** ao selecionar um `.csv` do banco, ler as linhas no navegador e transformá-las em novas pendências reais na lista.

#### Lançamentos (`/transactions`)

- **Edição de lançamento:** permitir editar descrição, valor, data, tipo e conta (reaproveitando o `NewTransactionModal`).
- **Busca e filtros avançados:** filtrar também por texto (descrição), por **conta** e por **mês/ano**.
- **Confirmação de exclusão** (para evitar cliques acidentais) e botão opcional de Restaurar dados de teste (`resetDemoData`).

#### Contas (`/accounts`)

- **CRUD de contas:** formulários para criar, editar e excluir contas bancárias.
- **Saldo calculado/atualizado:** atualizar o saldo da conta automaticamente quando houver entrada, saída ou transferência vinculada a ela.

#### Financiamentos (`/financing`)

- **CRUD de financiamentos:** cadastrar novos contratos, editar saldo devedor/parcelas e remover quitados.
- **Registro de pagamento de parcela:** ao pagar uma parcela, abater automaticamente os meses restantes/saldo devedor e gerar o lançamento de saída correspondente.

#### Dashboard (`/dashboard`)

- **Filtro por mês/ano:** permitir navegar entre meses (substituindo o `'dez/2026'` fixo) para ver o resumo de cada período.
- **Visão consolidada:** cards ou listas rápidas com últimas movimentações, total de dívidas/financiamentos e progresso geral das reservas.

### 2. Experiência do Usuário (UX) e Qualidade no Frontend

- **Notificações (_Toast_):** mensagens rápidas de confirmação (_"Lançamento salvo"_, _"Pendência conciliada"_, _"Erro ao salvar"_).
- **Estados de carregamento e erro (`loading` / `error`):** exibir feedback visual enquanto aguarda respostas da API.
- **Testes unitários de regras de negócio:** expandir os `.spec.ts` para testar cálculos (`monthlyBalance`, `savingsTotal`), adição/exclusão e validações do formulário.

### 3. Backend (Java + Spring Boot + Banco de Dados)

- **Modelagem e Banco de Dados:** criar tabelas/entidades (`Account`, `Transaction`, `Reserve`, `Financing`, `ReconciliationItem`), configurar PostgreSQL/MySQL e versionamento de schema (**Flyway**).
- **API REST:** criar Controllers, Services, Repositories (Spring Data JPA) e DTOs com validação (`@Valid`) e tratamento global de erros (`@RestControllerAdvice`).
- **Parser de extrato no servidor (opcional):** endpoint para processar arquivos CSV/PDF enviados pela tela de Conciliação.
- **Configuração de CORS:** liberar o acesso de `http://localhost:4200` durante o desenvolvimento.
- **Autenticação (opcional/recomendado):** Spring Security + JWT + tela de Login no Angular para uso multiusuário ou publicação online.

### 4. Integração Frontend ↔ Backend

- **Trocar Mocks/`localStorage` por `HttpClient`:** atualizar os 5 services para consumir `environment.apiUrl` (`GET`, `POST`, `PUT`/`PATCH`, `DELETE`).
- **Interceptors e Guards:** usar `provideHttpClient(withInterceptors([...]))` para tratamento global de erros HTTP (e envio de token JWT, se houver login) e `canActivate` nas rotas protegidas.
