import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { TxForm } from '@/components/TxForm';
import { EmptyState, Screen, TopBar } from '@/components/ui';
import { getTx } from '@/db/repo';
import type { TxView } from '@/db/types';

export default function EditTx() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  // Dimuat sekali: form memegang state-nya sendiri.
  const [tx, setTx] = useState<TxView | null | undefined>(undefined);
  useEffect(() => {
    getTx(Number(id)).then(setTx);
  }, [id]);

  if (tx === undefined) return null;
  if (tx === null)
    return (
      <Screen header={<TopBar small title="Edit transaksi" onBack={() => router.back()} />}>
        <EmptyState icon="alert" title="Transaksi tidak ditemukan" body="Mungkin sudah dihapus." />
      </Screen>
    );
  return <TxForm tx={tx} />;
}
