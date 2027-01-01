import { useSyncExternalStore } from 'react';
import { Dimensions, Platform } from 'react-native';
import { builtInCatalogue } from '../domain/catalogue.ts';
import { defaultOrientationForScreen } from '../domain/communication.ts';
import { boardCopy } from '../strings/ar.ts';
import { AppStore, type AppState } from './appStore.ts';
import { getLocalDatabase } from './database.ts';
import {
  backupSupported,
  keepFile,
  keepSound,
  mediaFiles,
  openBackupFolder,
  pickBackupFolder,
  removeUnusedFiles,
} from './files';
import { ProfileStore } from './profileStore.ts';

/** The app's saved data. Change it here, and read it with useSawti(). */
export const sawti = new AppStore({
  openStore: async () => new ProfileStore(await getLocalDatabase()),
  catalogue: builtInCatalogue,
  defaultName: boardCopy.title,
  orientation: () => {
    const { width, height } = Dimensions.get('window');
    return defaultOrientationForScreen(width, height);
  },
  media: mediaFiles,
  keepFile,
  keepSound,
  removeUnusedFiles,
  backupFolders: {
    supported: backupSupported,
    // iPadOS takes folder access away when the app closes (C29).
    automatic: Platform.OS === 'android',
    pick: pickBackupFolder,
    open: openBackupFolder,
  },
});

export function useSawti(): AppState {
  return useSyncExternalStore(sawti.subscribe, sawti.getState, sawti.getState);
}
