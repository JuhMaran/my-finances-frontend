import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { TransactionsService } from '../../core/services/transactions';
import { AccountsService } from '../../core/services/accounts';

export type DashboardTagTone = 'default' | 'ouro';

export interface DashboardCard {
  id: string;
  label: string;
  amount: number;
  tag?: string;
  tagTone?: DashboardTagTone;
}

@Component({
  imports: [CurrencyPipe],
  selector: 'app-dashboard',
  styleUrl: './dashboard.scss',
  templateUrl: './dashboard.html',
})
export class Dashboard {
  private readonly transactionsService = inject(TransactionsService);
  private readonly accountsService = inject(AccountsService);

  protected readonly cards = computed<DashboardCard[]>(() => [
    {
      id: 'checking-balance',
      label: 'Saldo em Conta Corrente',
      amount: this.accountsService.checkingTotal(),
      tag: 'contas correntes',
      tagTone: 'default',
    },
    {
      id: 'savings',
      label: 'Poupança',
      amount: this.accountsService.savingsTotal(),
      tag: 'poupança + invest.',
      tagTone: 'ouro',
    },
    {
      id: 'income',
      label: 'Entradas',
      amount: this.transactionsService.incomeTotal(),
    },
    {
      id: 'expenses',
      label: 'Saídas',
      amount: this.transactionsService.expenseTotal(),
    },
  ]);
}
