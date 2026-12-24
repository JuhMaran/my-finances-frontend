import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FinancingService } from '../../core/services/financing';

import { Financing as FinancingItem } from '../../core/models/financing.model';

@Component({
  imports: [CurrencyPipe, ReactiveFormsModule],
  selector: 'app-financing',
  styleUrl: './financing.scss',
  templateUrl: './financing.html',
})
export class Financing {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly financingService = inject(FinancingService);

  protected readonly financings = this.financingService.financings;
  protected readonly isFormOpen = signal(false);
  protected readonly editingFinancingId = signal<string | null>(null);

  protected readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    amount: [null as number | null, [Validators.required, Validators.min(0)]],
    details: [''],
  });

  protected openCreateForm(): void {
    this.editingFinancingId.set(null);
    this.form.reset({
      name: '',
      amount: null,
      details: '',
    });
    this.isFormOpen.set(true);
  }

  protected openEditForm(item: FinancingItem): void {
    this.editingFinancingId.set(item.id);
    this.form.reset({
      name: item.name,
      amount: item.amount,
      details: item.details,
    });
    this.isFormOpen.set(true);
  }

  protected closeForm(): void {
    this.isFormOpen.set(false);
    this.editingFinancingId.set(null);
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { name, amount, details } = this.form.getRawValue();
    if (amount === null) {
      return;
    }

    const payload: Omit<FinancingItem, 'id'> = {
      name: name.trim(),
      amount: Number(amount),
      details: details.trim(),
    };

    const editingId = this.editingFinancingId();
    if (editingId) {
      this.financingService.updateFinancing(editingId, payload);
    } else {
      this.financingService.addFinancing(payload);
    }

    this.closeForm();
  }

  protected removeFinancing(id: string): void {
    this.financingService.removeFinancing(id);
  }

  protected resetDemoFinancings(): void {
    this.financingService.resetDemoData();
  }
}
