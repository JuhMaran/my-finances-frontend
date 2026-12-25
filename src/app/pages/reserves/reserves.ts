import { CurrencyPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ReservesService } from '../../core/services/reserves';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Reserve, ReserveBarTone, ReserveRequest } from '../../core/models/reserve.model';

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
export class Reserves implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly reservesService = inject(ReservesService);

  protected readonly reserves = this.reservesService.reserves;
  protected readonly isFormOpen = signal(false);
  protected readonly editingReserveId = signal<number | null>(null);

  protected readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    kpiAmount: [null as number | null, [Validators.min(0)]],
    targetAmount: [null as number | null, [Validators.min(0)]],
    sixMonthsTarget: [null as number | null, [Validators.min(0)]],
    twelveMonthsTarget: [null as number | null, [Validators.min(0)]],
    barTone: ['default' as ReserveBarTone, [Validators.required]],
    subtitle: [''],
  });

  ngOnInit(): void {
    void this.reservesService.loadReserves();
  }

  protected getProgressInfo(reserve: Reserve): ReserveProgressInfo | null {
    const percent = reserve.progressPercent;
    if (percent == null) {
      return null;
    }

    const current = reserve.kpiAmount;
    if (current != null) {
      if (
        reserve.sixMonthsTarget != null &&
        reserve.sixMonthsTarget > 0 &&
        (current < reserve.sixMonthsTarget ||
          reserve.twelveMonthsTarget == null ||
          reserve.twelveMonthsTarget <= 0)
      ) {
        return { percent, label: `${percent}% da meta de 6 meses` };
      }

      if (reserve.twelveMonthsTarget != null && reserve.twelveMonthsTarget > 0) {
        return { percent, label: `${percent}% da meta de 12 meses` };
      }

      if (reserve.targetAmount != null && reserve.targetAmount > 0) {
        return {
          percent,
          label: `${percent}% da meta (${reserve.targetAmount.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
          })})`,
        };
      }
    }

    return { percent };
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

  protected async onSubmit(): Promise<void> {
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

    const payload: ReserveRequest = {
      name: name.trim(),
      kpiAmount: kpiAmount !== null ? Number(kpiAmount) : null,
      targetAmount: targetAmount !== null ? Number(targetAmount) : null,
      sixMonthsTarget: sixMonthsTarget !== null ? Number(sixMonthsTarget) : null,
      twelveMonthsTarget: twelveMonthsTarget !== null ? Number(twelveMonthsTarget) : null,
      barTone,
      subtitle: trimmedSubtitle ? trimmedSubtitle : null,
    };

    const editingId = this.editingReserveId();
    if (editingId !== null) {
      await this.reservesService.updateReserve(editingId, payload);
    } else {
      await this.reservesService.addReserve(payload);
    }

    this.closeForm();
  }

  protected async removeReserve(id: number): Promise<void> {
    await this.reservesService.removeReserve(id);
  }
}
