import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { Account, AccountType } from '../../core/models/account.model';
import { AccountsService } from '../../core/services/accounts';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { setThrowInvalidWriteToSignalError } from '@angular/core/primitives/signals';

@Component({
  imports: [CurrencyPipe, ReactiveFormsModule],
  selector: 'app-accounts',
  styleUrl: './accounts.scss',
  templateUrl: './accounts.html',
})
export class Accounts {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly accountsService = inject(AccountsService);

  protected readonly accounts = this.accountsService.accounts;
  protected readonly isFormOpen = signal(false);
  protected readonly editingAccountId = signal<string | null>(null);

  protected readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    type: ['checking' as AccountType, [Validators.required]],
    balance: [null as number | null, [Validators.min(0)]],
    details: [''],
  });

  protected getTypeLabel(type: AccountType): string {
    switch (type) {
      case 'checking':
        return 'Conta Corrente';
      case 'savings':
        return 'Poupança';
      case 'investment':
        return 'Investimento / Caixinha';
      case 'other':
        return 'Outra';
    }
  }

  // Abrir e criar formulário
  protected openCreateForm(): void {
    this.editingAccountId.set(null);
    this.form.reset({
      name: '',
      type: 'checking',
      balance: null,
      details: '',
    });
    this.isFormOpen.set(true);
  }

  // Abrir e editar formulário
  protected openEditForm(account: Account): void {
    this.editingAccountId.set(account.id);
    this.form.reset({
      name: account.name,
      type: account.type,
      balance: account.balance ?? null,
      details: account.details ?? '',
    });
    this.isFormOpen.set(true);
  }

  // Fechar formulário
  protected closeForm(): void {
    this.isFormOpen.set(false);
    this.editingAccountId.set(null);
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { name, type, balance, details } = this.form.getRawValue();
    const trimmedDetails = details.trim();

    const payload: Omit<Account, 'id'> = {
      name: name.trim(),
      type,
      balance: balance !== null ? Number(balance) : undefined,
      details: trimmedDetails ? trimmedDetails : undefined,
    };

    const editingId = this.editingAccountId();
    if (editingId) {
      this.accountsService.updateAccount(editingId, payload);
    } else {
      this.accountsService.addAccount(payload);
    }

    this.closeForm();
  }

  protected removeAccount(id: string): void {
    this.accountsService.removeAccount(id);
  }

  protected resetDemoAccounts(): void {
    this.accountsService.resetDemoData();
  }
}
