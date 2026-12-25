import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Transaction, TransactionFilter } from '../../core/models/transaction.model';
import { AccountsService } from '../../core/services/accounts';
import { TransactionsService } from '../../core/services/transactions';

@Component({
  imports: [CurrencyPipe, DatePipe],
  selector: 'app-transactions',
  styleUrl: './transactions.scss',
  templateUrl: './transactions.html',
})
export class Transactions implements OnInit {
  private readonly transactionsService = inject(TransactionsService);
  private readonly accountsService = inject(AccountsService);

  protected readonly activeFilter = signal<TransactionFilter>('all');
  protected readonly searchTerm = signal('');
  protected readonly selectedAccountId = signal<number | 'all'>('all');
  protected readonly accounts = this.accountsService.accounts;

  protected readonly filteredTransactions = computed(() => {
    const filter = this.activeFilter();
    const search = this.searchTerm().trim().toLowerCase();
    const accountId = this.selectedAccountId();

    return this.transactionsService.transactions().filter((item) => {
      const matchesType = filter === 'all' || item.type === filter;
      const matchesAccount = accountId === 'all' || item.accountId === accountId;
      const matchesSearch =
        !search ||
        item.description.toLowerCase().includes(search) ||
        item.accountName.toLowerCase().includes(search);

      return matchesType && matchesAccount && matchesSearch;
    });
  });

  ngOnInit(): void {
    void this.transactionsService.loadTransactions();
    void this.accountsService.loadAccounts();
  }

  protected setFilter(filter: TransactionFilter): void {
    this.activeFilter.set(filter);
  }

  protected onSearchChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }

  protected onAccountFilterChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.selectedAccountId.set(value === 'all' ? 'all' : Number(value));
  }

  protected clearFilters(): void {
    this.activeFilter.set('all');
    this.searchTerm.set('');
    this.selectedAccountId.set('all');
  }

  protected openNewTransactionModal(): void {
    this.transactionsService.openNewModal();
  }

  protected openEditTransactionModal(transaction: Transaction): void {
    this.transactionsService.openEditModal(transaction);
  }

  protected async removeTransaction(id: number): Promise<void> {
    await this.transactionsService.removeTransaction(id);
  }
}
