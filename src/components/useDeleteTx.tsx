import React, { useState } from 'react';
import { deleteTx } from '@/db/repo';
import type { TxView } from '@/db/types';
import { signed } from '@/lib/format';
import { ConfirmDialog } from './Sheet';
import { txTitle } from './TransactionItem';

/** Hapus transaksi lewat ConfirmDialog yang menyebut apa yang terdampak. */
export function useDeleteTx(onDone?: () => void) {
  const [target, setTarget] = useState<TxView | null>(null);
  const dialog = (
    <ConfirmDialog
      visible={!!target}
      title="Hapus transaksi ini?"
      body={
        target
          ? `${txTitle(target)} · ${signed(target.amount, target.type)} akan dihapus dan saldo ${target.account_name ?? 'akun'} ikut berubah. Tindakan ini tidak bisa dibatalkan.`
          : undefined
      }
      onCancel={() => setTarget(null)}
      onConfirm={async () => {
        const t = target;
        setTarget(null);
        if (t) await deleteTx(t.id);
        onDone?.();
      }}
    />
  );
  return { ask: setTarget, dialog };
}
