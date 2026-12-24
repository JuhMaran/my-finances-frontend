import { Routes } from '@angular/router';
import { Financing } from './pages/financing/financing';
import { Reserves } from './pages/reserves/reserves';
import { Transactions } from './pages/transactions/transactions';
import { Dashboard } from './pages/dashboard/dashboard';
import { Reconciliation } from './pages/reconciliation/reconciliation';
import { Accounts } from './pages/accounts/accounts';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: Dashboard, title: 'Dashboard' },
  { path: 'transactions', component: Transactions, title: 'Lançamentos' },
  { path: 'accounts', component: Accounts, title: 'Contas' },
  { path: 'reserves', component: Reserves, title: 'Reservas' },
  { path: 'financing', component: Financing, title: 'Financiamentos' },
  { path: 'reconciliation', component: Reconciliation, title: 'Conciliação' },
  { path: '**', redirectTo: 'dashboard' },
];
