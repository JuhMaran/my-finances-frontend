import { Component, effect, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TransactionRequest, TransactionType } from '../../../core/models/transaction.model';
import { AccountsService } from '../../../core/services/accounts';
import { TransactionsService } from '../../../core/services/transactions';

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

  protected readonly form = this.fb.group({
    type: ['expense' as TransactionType, [Validators.required]],
    description: ['', [Validators.required, Validators.minLength(2)]],
    amount: [null as number | null, [Validators.required, Validators.min(0.01)]],
    accountId: [null as number | null, [Validators.required]],
    transactionDate: [this.todayIsoDate(), [Validators.required]],
  });

  constructor() {
    if (this.accounts().length === 0) {
      void this.accountsService.loadAccounts();
    }

    const editing = this.editingTransaction();
    if (editing) {
      this.form.patchValue({
        type: editing.type,
        description: editing.description,
        amount: editing.amount,
        accountId: editing.accountId,
        transactionDate: editing.transactionDate,
      });
    } else {
      effect(() => {
        const list = this.accounts();
        if (list.length > 0 && this.form.controls.accountId.value === null) {
          this.form.controls.accountId.setValue(list[0].id);
        }
      });
    }
  }

  protected close(): void {
    this.transactionsService.closeNewModal();
  }

  protected async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { type, description, amount, accountId, transactionDate } = this.form.getRawValue();

    if (amount === null || accountId === null) {
      return;
    }

    const payload: TransactionRequest = {
      type,
      description: description.trim(),
      amount: Number(amount),
      accountId: Number(accountId),
      transactionDate,
    };

    const editing = this.editingTransaction();
    if (editing) {
      await this.transactionsService.updateTransaction(editing.id, payload);
    } else {
      await this.transactionsService.addTransaction(payload);
    }

    this.close();
  }

  private todayIsoDate(): string {
    return new Date().toISOString().slice(0, 10);
  }
}
