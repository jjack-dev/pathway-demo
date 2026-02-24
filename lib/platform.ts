// lib/platform.ts
import { Capacitor } from '@capacitor/core';

/** True when running inside the Capacitor iOS/Android shell */
export function isNativeApp(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

/** True when running in a desktop browser (not native app) */
export function isDesktopWeb(): boolean {
  return !isNativeApp();
}
