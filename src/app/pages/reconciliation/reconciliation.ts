import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ReconciliationService } from '../../core/services/reconciliation';
import { TransactionType } from '../../core/models/transaction.model';
import { AccountsService } from '../../core/services/accounts';
import { HttpErrorResponse } from '@angular/common/http';

interface ImportFeedback {
  tone: 'success' | 'error' | 'info';
  message: string;
}

@Component({
  imports: [CurrencyPipe, DatePipe],
  selector: 'app-reconciliation',
  styleUrl: './reconciliation.scss',
  templateUrl: './reconciliation.html',
})
export class Reconciliation implements OnInit {
  private readonly reconciliationService = inject(ReconciliationService);
  private readonly accountsService = inject(AccountsService);

  protected readonly selectedFileName = signal<string | null>(null);
  protected readonly importFeedback = signal<ImportFeedback | null>(null);
  protected readonly pendingItems = this.reconciliationService.pendingItems;
  protected readonly accounts = this.accountsService.accounts;
  private readonly selectedAccounts = signal<Record<number, number>>({});

  ngOnInit(): void {
    void this.reconciliationService.loadPending();
    void this.accountsService.loadAccounts();
  }

  protected async onFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;

    if (!file) {
      return;
    }

    this.selectedFileName.set(file.name);

    try {
      const imported = await this.reconciliationService.importCsv(file);
      this.importFeedback.set({
        tone: 'success',
        message: `${imported.length} lançamento(s) importado(s) e salvo(s) no servidor.`,
      });
    } catch (error) {
      const message =
        error instanceof HttpErrorResponse && error.error?.message
          ? String(error.error.message)
          : 'Não foi possível importar o arquivo selecionado.';

      this.importFeedback.set({
        tone: file.name.toLowerCase().endsWith('.pdf') ? 'info' : 'error',
        message,
      });
    } finally {
      input.value = '';
    }
  }

  protected getSelectedAccountId(itemId: number): number | null {
    return this.selectedAccounts()[itemId] ?? this.accounts()[0]?.id ?? null;
  }

  protected onAccountChange(itemId: number, event: Event): void {
    const value = Number((event.target as HTMLSelectElement).value);
    if (!Number.isNaN(value)) {
      this.selectedAccounts.update((current) => ({
        ...current,
        [itemId]: value,
      }));
    }
  }

  protected async reconcileAsTransaction(itemId: number, type: TransactionType): Promise<void> {
    const accountId = this.getSelectedAccountId(itemId);
    if (accountId === null) {
      return;
    }

    await this.reconciliationService.resolve(itemId, accountId, type);
  }

  protected async ignorePending(id: number): Promise<void> {
    await this.reconciliationService.ignore(id);
  }
}
