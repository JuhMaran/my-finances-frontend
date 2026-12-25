import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { DashboardSummary } from '../models/dashboard.model';
import { firstValueFrom } from 'rxjs';

@Service()
export class DashboardService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/dashboard`;

  private readonly _summary = signal<DashboardSummary>({
    checkingTotal: 0,
    savingsTotal: 0,
    incomeTotal: 0,
    expenseTotal: 0,
  });

  readonly summary = this._summary.asReadonly();

  async loadSummary(): Promise<void> {
    const data = await firstValueFrom(this.http.get<DashboardSummary>(`${this.apiUrl}/summary`));
    this._summary.set(data);
  }
}
