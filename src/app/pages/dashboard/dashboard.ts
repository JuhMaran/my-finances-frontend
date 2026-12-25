import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, computed, inject } from '@angular/core';
import { DashboardService } from '../../core/services/dashboard';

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
export class Dashboard implements OnInit {
  private readonly dashboardService = inject(DashboardService);

  protected readonly cards = computed<DashboardCard[]>(() => {
    const summary = this.dashboardService.summary();

    return [
      {
        id: 'checking-balance',
        label: 'Saldo em Conta Corrente',
        amount: summary.checkingTotal,
        tag: 'contas correntes',
        tagTone: 'default',
      },
      {
        id: 'savings',
        label: 'Poupança',
        amount: summary.savingsTotal,
        tag: 'poupança + invest.',
        tagTone: 'ouro',
      },
      {
        id: 'income',
        label: 'Entradas',
        amount: summary.incomeTotal,
      },
      {
        id: 'expenses',
        label: 'Saídas',
        amount: summary.expenseTotal,
      },
    ];
  });

  ngOnInit(): void {
    void this.dashboardService.loadSummary();
  }
}
