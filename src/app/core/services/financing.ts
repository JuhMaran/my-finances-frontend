import { computed, effect, inject, Service, signal } from '@angular/core';
import { Financing, FinancingRequest } from '../models/financing.model';
import { firstValueFrom } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Service()
export class FinancingService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/financings`;

  private readonly _financings = signal<Financing[]>([]);
  readonly financings = this._financings.asReadonly();

  constructor() {
    void this.loadFinancings();
  }

  async loadFinancings(): Promise<void> {
    const data = await firstValueFrom(this.http.get<Financing[]>(this.apiUrl));
    this._financings.set(data);
  }

  async addFinancing(input: FinancingRequest): Promise<void> {
    await firstValueFrom(this.http.post<Financing>(this.apiUrl, input));
    await this.loadFinancings();
  }

  async updateFinancing(id: number, input: FinancingRequest): Promise<void> {
    await firstValueFrom(this.http.put<Financing>(`${this.apiUrl}/${id}`, input));
    await this.loadFinancings();
  }

  async removeFinancing(id: number): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`${this.apiUrl}/${id}`));
    await this.loadFinancings();
  }
}
