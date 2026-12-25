import { effect, inject, Service, signal } from '@angular/core';
import { Reserve, ReserveRequest } from '../models/reserve.model';
import { firstValueFrom } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Service()
export class ReservesService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/reserves`;

  private readonly _reserves = signal<Reserve[]>([]);
  readonly reserves = this._reserves.asReadonly();

  constructor() {
    void this.loadReserves();
  }

  async loadReserves(): Promise<void> {
    const data = await firstValueFrom(this.http.get<Reserve[]>(this.apiUrl));
    this._reserves.set(data);
  }

  async addReserve(input: ReserveRequest): Promise<void> {
    await firstValueFrom(this.http.post<Reserve>(this.apiUrl, input));
    await this.loadReserves();
  }

  async updateReserve(id: number, input: ReserveRequest): Promise<void> {
    await firstValueFrom(this.http.put<Reserve>(`${this.apiUrl}/${id}`, input));
    await this.loadReserves();
  }

  async removeReserve(id: number): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`${this.apiUrl}/${id}`));
    await this.loadReserves();
  }
}
