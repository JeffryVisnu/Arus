import { Platform } from 'react-native';
import { requireOptionalNativeModule, type EventSubscription } from 'expo';

export type RawStatus = 'pending' | 'parsed' | 'ignored' | 'unparsed' | 'error';

export interface RawNotif {
  id: number;
  pkg: string;
  title: string | null;
  text: string | null;
  bigText: string | null;
  subText: string | null;
  /** Teks utama: bigText bila ada, selain itu text. */
  content: string;
  postTime: number;
  receivedAt: number;
  status: RawStatus;
  note: string | null;
  txId: number | null;
}

interface NativeArusNotif {
  isPermissionGranted(): boolean;
  openPermissionSettings(): void;
  requestRebind(): void;
  setWatchedPackages(pkgs: string[]): void;
  getWatchedPackages(): string[];
  setCaptureAll(on: boolean): void;
  getCaptureAll(): boolean;
  setAutoEnabled(on: boolean): void;
  getAutoEnabled(): boolean;
  isPackageInstalled(pkg: string): boolean;
  getPending(limit: number): Promise<RawNotif[]>;
  getRecent(limit: number): Promise<RawNotif[]>;
  markProcessed(id: number, status: RawStatus, note: string | null, txId: number | null): Promise<void>;
  requeue(ids: number[]): Promise<void>;
  clearLog(): Promise<void>;
  injectTest(pkg: string, title: string | null, text: string): Promise<number>;
  addListener(event: 'onNotification', cb: (e: { id: number; pkg: string }) => void): EventSubscription;
}

const native = Platform.OS === 'android' ? requireOptionalNativeModule<NativeArusNotif>('ArusNotif') : null;

/** true bila modul native tersedia (development/release build, bukan Expo Go). */
export const isAvailable = !!native;

export function isPermissionGranted(): boolean {
  return native?.isPermissionGranted() ?? false;
}

export function openPermissionSettings() {
  native?.openPermissionSettings();
}

export function requestRebind() {
  native?.requestRebind();
}

export function setWatchedPackages(pkgs: string[]) {
  native?.setWatchedPackages(pkgs);
}

export function getWatchedPackages(): string[] {
  return native?.getWatchedPackages() ?? [];
}

export function setCaptureAll(on: boolean) {
  native?.setCaptureAll(on);
}

export function getCaptureAll(): boolean {
  return native?.getCaptureAll() ?? false;
}

/**
 * Sakelar utama pencatatan otomatis. Nyala: dibaca & diproses di latar belakang,
 * juga setelah HP restart. Mati: tidak ada yang berjalan di latar belakang.
 */
export function setAutoEnabled(on: boolean) {
  native?.setAutoEnabled(on);
}

export function getAutoEnabled(): boolean {
  return native?.getAutoEnabled() ?? false;
}

export function isPackageInstalled(pkg: string): boolean {
  return native?.isPackageInstalled(pkg) ?? false;
}

export async function getPending(limit = 50): Promise<RawNotif[]> {
  return native ? native.getPending(limit) : [];
}

export async function getRecent(limit = 200): Promise<RawNotif[]> {
  return native ? native.getRecent(limit) : [];
}

export async function markProcessed(id: number, status: RawStatus, note: string | null = null, txId: number | null = null) {
  await native?.markProcessed(id, status, note, txId);
}

export async function requeue(ids: number[]) {
  await native?.requeue(ids);
}

export async function clearLog() {
  await native?.clearLog();
}

export async function injectTest(pkg: string, title: string | null, text: string): Promise<number> {
  return native ? native.injectTest(pkg, title, text) : -1;
}

export function addNotificationListener(cb: (e: { id: number; pkg: string }) => void): EventSubscription | null {
  return native ? native.addListener('onNotification', cb) : null;
}
