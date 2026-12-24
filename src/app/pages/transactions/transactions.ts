import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Transaction, TransactionFilter } from '../../core/models/transaction.model';
import { TransactionsService } from '../../core/services/transactions';
import { AccountsService } from '../../core/services/accounts';

@Component({
  imports: [CurrencyPipe],
  selector: 'app-transactions',
  styleUrl: './transactions.scss',
  templateUrl: './transactions.html',
})
export class Transactions {
  private readonly transactionsService = inject(TransactionsService);
  private readonly accountsService = inject(AccountsService);

  protected readonly activeFilter = signal<TransactionFilter>('all');
  protected readonly searchTerm = signal('');
  protected readonly selectedAccount = signal('all');

  protected readonly accountFilterOptions = computed(() => {
    const registered = this.accountsService.accounts().map((account) => account.name);
    const fromTransactions = this.transactionsService.transactions().map((item) => item.account);

    return Array.from(new Set([...registered, ...fromTransactions]));
  });

  protected readonly filteredTransactions = computed(() => {
    const filter = this.activeFilter();
    const search = this.searchTerm().trim().toLowerCase();
    const account = this.selectedAccount();

    return this.transactionsService.transactions().filter((item) => {
      const matchesType = filter === 'all' || item.type === filter;
      const matchesAccount = account === 'all' || item.account === account;
      const matchesSearch =
        !search ||
        item.description.toLowerCase().includes(search) ||
        item.account.toLowerCase().includes(search);

      return matchesType && matchesAccount && matchesSearch;
    });
  });

  protected setFilter(filter: TransactionFilter): void {
    this.activeFilter.set(filter);
  }

  protected onSearchChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }

  protected onAccountFilterChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.selectedAccount.set(select.value);
  }

  protected clearFilters(): void {
    this.activeFilter.set('all');
    this.searchTerm.set('');
    this.selectedAccount.set('all');
  }

  protected openNewTransactionModal(): void {
    this.transactionsService.openNewModal();
  }

  protected openEditTransactionModal(transaction: Transaction): void {
    this.transactionsService.openEditModal(transaction);
  }

  protected removeTransaction(id: string): void {
    this.transactionsService.removeTransaction(id);
  }
}
