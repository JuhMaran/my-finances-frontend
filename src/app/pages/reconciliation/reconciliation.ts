import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ReconciliationService } from '../../core/services/reconciliation';
import { Reconciliation as ReconciliationItem } from '../../core/models/reconciliation.model';
import { TransactionsService } from '../../core/services/transactions';
import { TransactionType } from '../../core/models/transaction.model';
import { AccountsService } from '../../core/services/accounts';
import { parseReconciliationCsv } from '../../core/utils/csv-reconciliation-parser';

interface ImportFeedback {
  tone: 'success' | 'error' | 'info';
  message: string;
}

@Component({
  imports: [CurrencyPipe],
  selector: 'app-reconciliation',
  styleUrl: './reconciliation.scss',
  templateUrl: './reconciliation.html',
})
export class Reconciliation {
  private readonly reconciliationService = inject(ReconciliationService);
  private readonly transactionsService = inject(TransactionsService);
  private readonly accountsService = inject(AccountsService);

  protected readonly selectedFileName = signal<string | null>(null);
  protected readonly importFeedback = signal<ImportFeedback | null>(null);
  protected readonly pendingItems = this.reconciliationService.pendingItems;
  protected readonly accounts = this.accountsService.accounts;
  private readonly selectedAccounts = signal<Record<string, string>>({});

  protected async onFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;

    if (!file) {
      return;
    }

    this.selectedFileName.set(file.name);

    try {
      if (file.name.toLowerCase().endsWith('.pdf')) {
        this.importFeedback.set({
          tone: 'info',
          message:
            'PDF selecionado. A leitura automática de PDF ficará no backend Java + Spring; para testar no navegador agora, selecione um arquivo .csv.',
        });
        return;
      }

      const content = await file.text();
      const parsedItems = parseReconciliationCsv(content);

      if (parsedItems.length === 0) {
        this.importFeedback.set({
          tone: 'error',
          message:
            'Nenhuma linha válida encontrada. Use o padrão: Data;Descrição;Valor (ex.: 24/12/2026;Padaria;-28,50).',
        });
        return;
      }

      const count = this.reconciliationService.addImportedItems(parsedItems);
      this.importFeedback.set({
        tone: 'success',
        message: `${count} lançamento(s) importado(s) para a lista de pendências abaixo.`,
      });
    } catch {
      this.importFeedback.set({
        tone: 'error',
        message: 'Não foi possível ler o arquivo selecionado.',
      });
    } finally {
      input.value = '';
    }
  }

  protected getSelectedAccount(itemId: string): string {
    return this.selectedAccounts()[itemId] ?? this.accounts()[0]?.name ?? 'Itaú — Conta Corrente';
  }

  protected onAccountChange(itemId: string, event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.selectedAccounts.update((current) => ({
      ...current,
      [itemId]: select.value,
    }));
  }

  protected reconcileAsTransaction(item: ReconciliationItem, type: TransactionType): void {
    this.transactionsService.addTransaction({
      date: item.date,
      description: item.description,
      account: this.getSelectedAccount(item.id),
      amount: item.amount,
      type,
    });

    this.reconciliationService.markResolved(item.id);
  }

  protected ignorePending(id: string): void {
    this.reconciliationService.markResolved(id);
  }

  protected resetPendingDemo(): void {
    this.reconciliationService.resetDemoData();
  }
}
