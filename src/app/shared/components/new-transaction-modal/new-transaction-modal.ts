import { Component, computed, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TransactionsService } from '../../../core/services/transactions';
import { AccountsService } from '../../../core/services/accounts';
import { TransactionType } from '../../../core/models/transaction.model';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-new-transaction-modal',
  styleUrl: './new-transaction-modal.scss',
  templateUrl: './new-transaction-modal.html',
})
export class NewTransactionModal {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly transactionsService = inject(TransactionsService);
  private readonly accountsService = inject(AccountsService);

  protected readonly accounts = this.accountsService.accounts;
  protected readonly editingTransaction = this.transactionsService.editingTransaction;

  protected readonly accountOptions = computed(() => {
    const names = this.accounts().map((account) => account.name);
    const editingAccount = this.editingTransaction()?.account;

    if (editingAccount && !names.includes(editingAccount)) {
      return [editingAccount, ...names];
    }

    return names;
  });

  protected readonly form = this.fb.group({
    type: ['expense' as TransactionType, [Validators.required]],
    description: ['', [Validators.required, Validators.minLength(2)]],
    amount: [null as number | null, [Validators.required, Validators.min(0.01)]],
    account: [this.accounts()[0]?.name ?? 'Itaú — Conta Corrente', [Validators.required]],
    date: [this.todayIsoDate(), [Validators.required]],
  });

  constructor() {
    const editing = this.editingTransaction();
    if (editing) {
      this.form.patchValue({
        type: editing.type,
        description: editing.description,
        amount: editing.amount,
        account: editing.account,
        date: this.toIsoDate(editing.date),
      });
    }
  }

  protected close(): void {
    this.transactionsService.closeNewModal();
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { type, description, amount, account, date } = this.form.getRawValue();
    if (amount === null) {
      return;
    }

    const [, month, day] = date.split('-');
    const payload = {
      type,
      description: description.trim(),
      amount: Number(amount),
      account,
      date: `${day}/${month}`,
    };

    const editing = this.editingTransaction();
    if (editing) {
      this.transactionsService.updateTransaction(editing.id, payload);
    } else {
      this.transactionsService.addTransaction(payload);
    }

    this.close();
  }

  private todayIsoDate(): string {
    return new Date().toISOString().slice(0, 10);
  }

  private toIsoDate(ddMm: string): string {
    const parts = ddMm.split('/');
    if (parts.length !== 2) {
      return this.todayIsoDate();
    }

    const [day, month] = parts;
    const year = new Date().getFullYear();
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }
}
