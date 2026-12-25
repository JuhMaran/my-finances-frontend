import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Account, AccountRequest, AccountType } from '../../core/models/account.model';
import { AccountsService } from '../../core/services/accounts';

@Component({
  imports: [CurrencyPipe, ReactiveFormsModule],
  selector: 'app-accounts',
  styleUrl: './accounts.scss',
  templateUrl: './accounts.html',
})
export class Accounts implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly accountsService = inject(AccountsService);

  protected readonly accounts = this.accountsService.accounts;
  protected readonly isFormOpen = signal(false);
  protected readonly editingAccountId = signal<number | null>(null);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    type: ['checking' as AccountType, [Validators.required]],
    balance: [null as number | null, [Validators.min(0)]],
    details: [''],
  });

  ngOnInit(): void {
    void this.accountsService.loadAccounts();
  }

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

  protected closeForm(): void {
    this.isFormOpen.set(false);
    this.editingAccountId.set(null);
  }

  protected async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { name, type, balance, details } = this.form.getRawValue();
    const trimmedDetails = details.trim();

    const payload: AccountRequest = {
      name: name.trim(),
      type,
      balance: balance !== null ? Number(balance) : null,
      details: trimmedDetails ? trimmedDetails : null,
    };

    this.errorMessage.set(null);

    try {
      const editingId = this.editingAccountId();
      if (editingId !== null) {
        await this.accountsService.updateAccount(editingId, payload);
      } else {
        await this.accountsService.addAccount(payload);
      }
      this.closeForm();
    } catch {
      this.errorMessage.set('Não foi possível salvar a conta.');
    }
  }

  protected async removeAccount(id: number): Promise<void> {
    this.errorMessage.set(null);
    try {
      await this.accountsService.removeAccount(id);
    } catch {
      this.errorMessage.set(
        'Não é possível excluir uma conta que já possui lançamentos vinculados.',
      );
    }
  }
}
