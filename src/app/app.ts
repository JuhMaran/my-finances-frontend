import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TransactionsService } from './core/services/transactions';
import { NewTransactionModal } from './shared/components/new-transaction-modal/new-transaction-modal';

@Component({
  imports: [RouterOutlet, RouterLinkActive, RouterLink, NewTransactionModal],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  private readonly transactionsService = inject(TransactionsService);

  protected readonly isModalOpen = this.transactionsService.isModalOpen;

  protected openNewTransactionModal(): void {
    this.transactionsService.openNewModal();
  }
}
