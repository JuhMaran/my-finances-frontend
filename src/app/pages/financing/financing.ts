import { CurrencyPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FinancingService } from '../../core/services/financing';

import { Financing as FinancingItem, FinancingRequest } from '../../core/models/financing.model';

@Component({
  imports: [CurrencyPipe, ReactiveFormsModule],
  selector: 'app-financing',
  styleUrl: './financing.scss',
  templateUrl: './financing.html',
})
export class Financing implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly financingService = inject(FinancingService);

  protected readonly financings = this.financingService.financings;
  protected readonly isFormOpen = signal(false);
  protected readonly editingFinancingId = signal<number | null>(null);

  protected readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    amount: [null as number | null, [Validators.required, Validators.min(0)]],
    details: [''],
  });

  ngOnInit(): void {
    void this.financingService.loadFinancings();
  }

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
      details: item.details ?? '',
    });
    this.isFormOpen.set(true);
  }

  protected closeForm(): void {
    this.isFormOpen.set(false);
    this.editingFinancingId.set(null);
  }

  protected async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { name, amount, details } = this.form.getRawValue();
    if (amount === null) {
      return;
    }

    const trimmedDetails = details.trim();
    const payload: FinancingRequest = {
      name: name.trim(),
      amount: Number(amount),
      details: trimmedDetails ? trimmedDetails : null,
    };

    const editingId = this.editingFinancingId();
    if (editingId !== null) {
      await this.financingService.updateFinancing(editingId, payload);
    } else {
      await this.financingService.addFinancing(payload);
    }

    this.closeForm();
  }

  protected async removeFinancing(id: number): Promise<void> {
    await this.financingService.removeFinancing(id);
  }
}
