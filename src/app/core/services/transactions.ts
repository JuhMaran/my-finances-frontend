import { Service, computed, effect, inject, signal } from '@angular/core';
import { Transaction, TransactionRequest } from '../models/transaction.model';
import { firstValueFrom } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { AccountsService } from './accounts';
import { DashboardService } from './dashboard';
import { environment } from '../../../environments/environment';

const STORAGE_KEY = 'my-finances:transactions';

@Service()
export class TransactionsService {
  private readonly http = inject(HttpClient);
  private readonly accountsService = inject(AccountsService);
  private readonly dashboardService = inject(DashboardService);
  private readonly apiUrl = `${environment.apiUrl}/transactions`;

  private readonly _transactions = signal<Transaction[]>([]);
  private readonly _isModalOpen = signal(false);
  private readonly _editingTransaction = signal<Transaction | null>(null);

  readonly transactions = this._transactions.asReadonly();
  readonly isModalOpen = this._isModalOpen.asReadonly();
  readonly editingTransaction = this._editingTransaction.asReadonly();

  constructor() {
    void this.loadTransactions();
  }

  async loadTransactions(): Promise<void> {
    const data = await firstValueFrom(this.http.get<Transaction[]>(this.apiUrl));
    this._transactions.set(data);
  }

  openNewModal(): void {
    this._editingTransaction.set(null);
    this._isModalOpen.set(true);
  }

  openEditModal(transaction: Transaction): void {
    this._editingTransaction.set(transaction);
    this._isModalOpen.set(true);
  }

  closeNewModal(): void {
    this._isModalOpen.set(false);
    this._editingTransaction.set(null);
  }

  async addTransaction(input: TransactionRequest): Promise<void> {
    await firstValueFrom(this.http.post<Transaction>(this.apiUrl, input));
    await this.refreshAll();
  }

  async updateTransaction(id: number, input: TransactionRequest): Promise<void> {
    await firstValueFrom(this.http.put<Transaction>(`${this.apiUrl}/${id}`, input));
    await this.refreshAll();
  }

  async removeTransaction(id: number): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`${this.apiUrl}/${id}`));
    await this.refreshAll();
  }

  private async refreshAll(): Promise<void> {
    await Promise.all([
      this.loadTransactions(),
      this.accountsService.loadAccounts(),
      this.dashboardService.loadSummary(),
    ]);
  }
}
