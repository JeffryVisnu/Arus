import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';

/** Buka pemilih tanggal lalu jam (Android). Mengembalikan ms atau null bila dibatalkan. */
export function pickDateTime(initial: number, withTime = true): Promise<number | null> {
  return new Promise((resolve) => {
    DateTimePickerAndroid.open({
      value: new Date(initial),
      mode: 'date',
      onChange: (e, date) => {
        if (e.type !== 'set' || !date) return resolve(null);
        if (!withTime) return resolve(date.getTime());
        DateTimePickerAndroid.open({
          value: date,
          mode: 'time',
          is24Hour: true,
          onChange: (e2, d2) => {
            if (e2.type !== 'set' || !d2) return resolve(date.getTime());
            const out = new Date(date);
            out.setHours(d2.getHours(), d2.getMinutes(), 0, 0);
            resolve(out.getTime());
          },
        });
      },
    });
  });
}
