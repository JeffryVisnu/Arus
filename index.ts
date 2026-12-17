/**
 * Entry point khusus: daftarkan task Headless JS sebelum Expo Router dimuat,
 * supaya notifikasi bisa diproses walau UI Arus tidak dibuka.
 */
import { AppRegistry } from 'react-native';
import { BACKGROUND_TASK, runBackgroundIngest } from './src/notif/background';
import 'expo-router/entry';

AppRegistry.registerHeadlessTask(BACKGROUND_TASK, () => runBackgroundIngest);
