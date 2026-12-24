import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ReservesService } from '../../core/services/reserves';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Reserve, ReserveBarTone } from '../../core/models/reserve.model';

export interface ReserveProgressInfo {
  percent: number;
  label?: string;
}

@Component({
  imports: [CurrencyPipe, ReactiveFormsModule],
  selector: 'app-reserves',
  styleUrl: './reserves.scss',
  templateUrl: './reserves.html',
})
export class Reserves {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly reservesService = inject(ReservesService);

  protected readonly reserves = this.reservesService.reserves;
  protected readonly isFormOpen = signal(false);
  protected readonly editingReserveId = signal<string | null>(null);

  protected readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    kpiAmount: [null as number | null, [Validators.min(0)]],
    targetAmount: [null as number | null, [Validators.min(0)]],
    sixMonthsTarget: [null as number | null, [Validators.min(0)]],
    twelveMonthsTarget: [null as number | null, [Validators.min(0)]],
    barTone: ['default' as ReserveBarTone, [Validators.required]],
    subtitle: [''],
  });

  protected getProgressInfo(reserve: Reserve): ReserveProgressInfo | null {
    const current = reserve.kpiAmount;

    if (current !== undefined) {
      if (
        reserve.sixMonthsTarget !== undefined &&
        reserve.sixMonthsTarget > 0 &&
        (current < reserve.sixMonthsTarget ||
          reserve.twelveMonthsTarget === undefined ||
          reserve.twelveMonthsTarget <= 0)
      ) {
        const percent = Math.min(100, Math.round((current / reserve.sixMonthsTarget) * 100));
        return {
          percent,
          label: `${percent}% da meta de 6 meses`,
        };
      }

      if (reserve.twelveMonthsTarget !== undefined && reserve.twelveMonthsTarget > 0) {
        const percent = Math.min(100, Math.round((current / reserve.twelveMonthsTarget) * 100));
        return {
          percent,
          label: `${percent}% da meta de 12 meses`,
        };
      }

      if (reserve.targetAmount !== undefined && reserve.targetAmount > 0) {
        const percent = Math.min(100, Math.round((current / reserve.targetAmount) * 100));
        return {
          percent,
          label: `${percent}% da meta (${reserve.targetAmount.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
          })})`,
        };
      }
    }

    if (reserve.progressPercent !== undefined) {
      return { percent: Math.min(100, Math.max(0, reserve.progressPercent)) };
    }

    return null;
  }

  protected openCreateForm(): void {
    this.editingReserveId.set(null);
    this.form.reset({
      name: '',
      kpiAmount: null,
      targetAmount: null,
      sixMonthsTarget: null,
      twelveMonthsTarget: null,
      barTone: 'default',
      subtitle: '',
    });
    this.isFormOpen.set(true);
  }

  protected openEditForm(reserve: Reserve): void {
    this.editingReserveId.set(reserve.id);
    this.form.reset({
      name: reserve.name,
      kpiAmount: reserve.kpiAmount ?? null,
      targetAmount: reserve.targetAmount ?? null,
      sixMonthsTarget: reserve.sixMonthsTarget ?? null,
      twelveMonthsTarget: reserve.twelveMonthsTarget ?? null,
      barTone: reserve.barTone ?? 'default',
      subtitle: reserve.subtitle ?? '',
    });
    this.isFormOpen.set(true);
  }

  protected closeForm(): void {
    this.isFormOpen.set(false);
    this.editingReserveId.set(null);
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const {
      name,
      kpiAmount,
      targetAmount,
      sixMonthsTarget,
      twelveMonthsTarget,
      barTone,
      subtitle,
    } = this.form.getRawValue();

    const trimmedSubtitle = subtitle.trim();

    const payload: Omit<Reserve, 'id'> = {
      name: name.trim(),
      kpiAmount: kpiAmount !== null ? Number(kpiAmount) : undefined,
      targetAmount: targetAmount !== null ? Number(targetAmount) : undefined,
      sixMonthsTarget: sixMonthsTarget !== null ? Number(sixMonthsTarget) : undefined,
      twelveMonthsTarget: twelveMonthsTarget !== null ? Number(twelveMonthsTarget) : undefined,
      barTone,
      subtitle: trimmedSubtitle ? trimmedSubtitle : undefined,
    };

    const editingId = this.editingReserveId();
    if (editingId) {
      this.reservesService.updateReserve(editingId, payload);
    } else {
      this.reservesService.addReserve(payload);
    }

    this.closeForm();
  }

  protected removeReserve(id: string): void {
    this.reservesService.removeReserve(id);
  }

  protected resetDemoReserves(): void {
    this.reservesService.resetDemoData();
  }
}
