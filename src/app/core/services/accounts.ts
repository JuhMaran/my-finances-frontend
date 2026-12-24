import { computed, effect, Service, signal } from '@angular/core';
import { Account, AccountType } from '../models/account.model';
import { ACCOUNTS_MOCK } from '../mocks/accounts.mock';

const STORAGE_KEY = 'my-finances:accounts';

@Service()
export class AccountsService {
  private readonly _accounts = signal<Account[]>(this.loadFromStorage());

  readonly accounts = this._accounts.asReadonly();

  readonly checkingTotal = computed(() =>
    this._accounts()
      .filter((account) => account.type === 'checking' && account.balance !== undefined)
      .reduce((sum, account) => sum + (account.balance ?? 0), 0),
  );

  readonly savingsTotal = computed(() =>
    this._accounts()
      .filter(
        (account) =>
          (account.type === 'savings' || account.type === 'investment') &&
          account.balance !== undefined,
      )
      .reduce((sum, account) => sum + (account.balance ?? 0), 0),
  );

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this._accounts()));
      } catch {
        // Ignora caso o navegador bloqueie o localStorage
      }
    });
  }

  addAccount(input: Omit<Account, 'id'>): void {
    const newAccount: Account = {
      ...input,
      id: crypto.randomUUID(),
    };

    this._accounts.update((accounts) => [...accounts, newAccount]);
  }

  updateAccount(id: string, input: Omit<Account, 'id'>): void {
    this._accounts.update((accounts) =>
      accounts.map((account) => (account.id === id ? { ...input, id } : account)),
    );
  }

  removeAccount(id: string): void {
    this._accounts.update((accounts) => accounts.filter((account) => account.id !== id));
  }

  resetDemoData(): void {
    this._accounts.set(ACCOUNTS_MOCK);
  }

  private loadFromStorage(): Account[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return ACCOUNTS_MOCK;
      }

      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.map((item) => this.normalizeAccount(item))
        : ACCOUNTS_MOCK;
    } catch {
      return ACCOUNTS_MOCK;
    }
  }

  private normalizeAccount(raw: Partial<Account> & { includeInSavings?: boolean }): Account {
    const inferredType: AccountType = raw.type
      ? raw.type
      : raw.includeInSavings
        ? 'savings'
        : raw.id === 'itau-cc'
          ? 'checking'
          : 'other';

    return {
      id: raw.id ?? crypto.randomUUID(),
      name: raw.name ?? 'Conta sem nome',
      type: inferredType,
      balance: raw.balance,
      details: raw.details,
    };
  }
}
