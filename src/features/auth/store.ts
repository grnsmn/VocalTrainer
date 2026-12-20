import {
	createUserWithEmailAndPassword,
	onAuthStateChanged,
	sendPasswordResetEmail,
	signInWithEmailAndPassword,
	signOut,
} from 'firebase/auth';
import { create } from 'zustand';

import { auth } from '@/lib/firebase';
import { i18n } from '@/i18n';

export type SessionUser = { uid: string; email: string | null };

type AuthState = {
	user: SessionUser | null;
	/** true once Firebase has reported whether a session is persisted */
	ready: boolean;
};

export const useAuth = create<AuthState>(() => ({ user: null, ready: false }));

let started = false;
/** Subscribes to Firebase once and keeps the store in sync. */
export function startAuthListener() {
	if (started) return;
	started = true;
	onAuthStateChanged(auth, u => {
		useAuth.setState({
			user: u ? { uid: u.uid, email: u.email } : null,
			ready: true,
		});
	});
}

export const login = (email: string, password: string) =>
	signInWithEmailAndPassword(auth, email.trim(), password);

export const register = (email: string, password: string) =>
	createUserWithEmailAndPassword(auth, email.trim(), password);

export const resetPassword = (email: string) => sendPasswordResetEmail(auth, email.trim());

export const logout = () => signOut(auth);

/** true when the user closed the Google popup: no error to show. */
export function isAuthCancel(error: unknown): boolean {
	const code = (error as { code?: string })?.code ?? '';
	return code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request';
}

export function authErrorMessage(error: unknown): string {
	const code = (error as { code?: string })?.code ?? '';
	switch (code) {
		case 'auth/invalid-email':
			return i18n.t('authErrors.invalidEmail');
		case 'auth/invalid-credential':
		case 'auth/wrong-password':
		case 'auth/user-not-found':
			return i18n.t('authErrors.invalidCredentials');
		case 'auth/email-already-in-use':
			return i18n.t('authErrors.emailInUse');
		case 'auth/weak-password':
			return i18n.t('authErrors.weakPassword');
		case 'auth/too-many-requests':
			return i18n.t('authErrors.tooManyRequests');
		case 'auth/network-request-failed':
			return i18n.t('authErrors.network');
		case 'auth/popup-blocked':
			return i18n.t('authErrors.popupBlocked');
		case 'auth/account-exists-with-different-credential':
			return i18n.t('authErrors.accountExists');
		case 'auth/unauthorized-domain':
			return i18n.t('authErrors.unauthorizedDomain');
		case 'auth/operation-not-allowed':
			return i18n.t('authErrors.notAllowed');
		default:
			return i18n.t('authErrors.generic');
	}
}
