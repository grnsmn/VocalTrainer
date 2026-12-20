import { getApp, getApps, initializeApp } from 'firebase/app';
import {
	type Auth,
	browserLocalPersistence,
	browserPopupRedirectResolver,
	getAuth,
	initializeAuth,
} from 'firebase/auth';
import { getDatabase } from 'firebase/database';
import { getStorage } from 'firebase/storage';

import { firebaseConfig } from './firebase-config';

const isNew = getApps().length === 0;
export const app = isNew ? initializeApp(firebaseConfig) : getApp();

// Web: la sessione resta nel browser (localStorage), anche nella PWA installata.
// Il resolver serve al popup di accesso con Google.
export const auth: Auth = isNew
	? initializeAuth(app, {
			persistence: browserLocalPersistence,
			popupRedirectResolver: browserPopupRedirectResolver,
		})
	: getAuth(app);

export const db = getDatabase(app);
export const storage = getStorage(app);
