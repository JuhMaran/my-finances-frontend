import { computed, effect, inject, Service, signal } from '@angular/core';
import { Account, AccountRequest, AccountType } from '../models/account.model';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { DashboardService } from './dashboard';
import { firstValueFrom } from 'rxjs';

const STORAGE_KEY = 'my-finances:accounts';

@Service()
export class AccountsService {
  private readonly http = inject(HttpClient);
  private readonly dashboardService = inject(DashboardService);
  private readonly apiUrl = `${environment.apiUrl}/accounts`;

  private readonly _accounts = signal<Account[]>([]);
  readonly accounts = this._accounts.asReadonly();

  constructor() {
    void this.loadAccounts();
  }

  async loadAccounts(): Promise<void> {
    const data = await firstValueFrom(this.http.get<Account[]>(this.apiUrl));
    this._accounts.set(data);
  }

  async addAccount(input: AccountRequest): Promise<void> {
    await firstValueFrom(this.http.post<Account>(this.apiUrl, input));
    await Promise.all([this.loadAccounts(), this.dashboardService.loadSummary()]);
  }

  async updateAccount(id: number, input: AccountRequest): Promise<void> {
    await firstValueFrom(this.http.put<Account>(`${this.apiUrl}/${id}`, input));
    await Promise.all([this.loadAccounts(), this.dashboardService.loadSummary()]);
  }

  async removeAccount(id: number): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`${this.apiUrl}/${id}`));
    await Promise.all([this.loadAccounts(), this.dashboardService.loadSummary()]);
  }
}
