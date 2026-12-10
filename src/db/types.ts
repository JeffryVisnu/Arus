export type AccountKind = 'bank' | 'ewallet' | 'cash';
export type TxType = 'expense' | 'income' | 'transfer';
export type CategoryType = 'expense' | 'income';
export type TxSource = 'manual' | 'auto';
export type TxStatus = 'confirmed' | 'needs_check';

export interface Account {
  id: number;
  name: string;
  kind: AccountKind;
  number: string | null;
  initial_balance: number;
  notif_source: string | null;
  archived: number;
  sort: number;
  created_at: number;
}

export interface AccountWithBalance extends Account {
  balance: number;
}

export interface Category {
  id: number;
  name: string;
  type: CategoryType;
  icon: string;
  color: string;
  sort: number;
  is_default: number;
  archived: number;
}

export interface Transaction {
  id: number;
  type: TxType;
  amount: number;
  account_id: number;
  to_account_id: number | null;
  category_id: number | null;
  occurred_at: number;
  merchant: string | null;
  note: string | null;
  receipt_uri: string | null;
  source: TxSource;
  status: TxStatus;
  raw_text: string | null;
  raw_source: string | null;
  native_notif_id: number | null;
  dup_group: string | null;
  transfer_hint: string | null;
  created_at: number;
  updated_at: number;
}

/** Transaksi dengan data join untuk ditampilkan. */
export interface TxView extends Transaction {
  account_name: string | null;
  account_kind: AccountKind | null;
  to_account_name: string | null;
  category_name: string | null;
  category_icon: string | null;
  category_color: string | null;
}

export interface Budget {
  id: number;
  category_id: number;
  amount: number;
}

export type TxInput = Omit<
  Transaction,
  'id' | 'created_at' | 'updated_at' | 'raw_text' | 'raw_source' | 'native_notif_id' | 'dup_group' | 'transfer_hint'
> &
  Partial<Pick<Transaction, 'raw_text' | 'raw_source' | 'native_notif_id' | 'dup_group' | 'transfer_hint'>>;
