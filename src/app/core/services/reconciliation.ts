import { inject, Service, signal } from '@angular/core';
import { Reconciliation } from '../models/reconciliation.model';
import { firstValueFrom } from 'rxjs';
import { TransactionsService } from './transactions';
import { AccountsService } from './accounts';
import { DashboardService } from './dashboard';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { TransactionType } from '../models/transaction.model';

@Service()
export class ReconciliationService {
  private readonly http = inject(HttpClient);
  private readonly transactionsService = inject(TransactionsService);
  private readonly accountsService = inject(AccountsService);
  private readonly dashboardService = inject(DashboardService);
  private readonly apiUrl = `${environment.apiUrl}/reconciliations`;

  private readonly _pendingItems = signal<Reconciliation[]>([]);
  readonly pendingItems = this._pendingItems.asReadonly();

  constructor() {
    void this.loadPending();
  }

  async loadPending(): Promise<void> {
    const data = await firstValueFrom(this.http.get<Reconciliation[]>(this.apiUrl));
    this._pendingItems.set(data);
  }

  async importCsv(file: File): Promise<Reconciliation[]> {
    const formData = new FormData();
    formData.append('file', file);

    const imported = await firstValueFrom(
      this.http.post<Reconciliation[]>(`${this.apiUrl}/import`, formData),
    );
    await this.loadPending();
    return imported;
  }

  async resolve(id: number, accountId: number, type: TransactionType): Promise<void> {
    await firstValueFrom(
      this.http.post<Reconciliation>(`${this.apiUrl}/${id}/resolve`, {
        accountId,
        type,
      }),
    );

    await Promise.all([
      this.loadPending(),
      this.transactionsService.loadTransactions(),
      this.accountsService.loadAccounts(),
      this.dashboardService.loadSummary(),
    ]);
  }

  async ignore(id: number): Promise<void> {
    await firstValueFrom(this.http.post<Reconciliation>(`${this.apiUrl}/${id}/ignore`, {}));
    await this.loadPending();
  }
}
