import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import * as firebaseAuth from 'firebase/auth';
import { getDatabase } from 'firebase/database';
import { getStorage } from 'firebase/storage';

import { firebaseConfig } from './firebase-config';

// getReactNativePersistence esiste solo nella build React Native di firebase/auth
// e non compare nei tipi pubblicati: lo leggiamo dal modulo con un cast esplicito.
const { getReactNativePersistence } = firebaseAuth as unknown as {
	getReactNativePersistence: (storage: typeof AsyncStorage) => firebaseAuth.Persistence;
};

const isNew = getApps().length === 0;
export const app = isNew ? initializeApp(firebaseConfig) : getApp();

export const auth: firebaseAuth.Auth = isNew
	? firebaseAuth.initializeAuth(app, {
			persistence: getReactNativePersistence(AsyncStorage),
		})
	: firebaseAuth.getAuth(app);

export const db = getDatabase(app);
export const storage = getStorage(app);
