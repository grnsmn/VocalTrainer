import {
	createUserWithEmailAndPassword,
	onAuthStateChanged,
	sendPasswordResetEmail,
	signInWithEmailAndPassword,
	signOut,
} from 'firebase/auth';
import { create } from 'zustand';

import { auth } from '@/lib/firebase';

export type SessionUser = { uid: string; email: string | null };

type AuthState = {
	user: SessionUser | null;
	/** true quando Firebase ha detto se c'è una sessione salvata */
	ready: boolean;
};

export const useAuth = create<AuthState>(() => ({ user: null, ready: false }));

let started = false;
/** Ascolta Firebase una sola volta e tiene aggiornato lo store. */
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

/** true quando l'utente ha chiuso lui la finestra di Google: niente errore da mostrare. */
export function isAuthCancel(error: unknown): boolean {
	const code = (error as { code?: string })?.code ?? '';
	return code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request';
}

/** Messaggi leggibili al posto dei codici di errore di Firebase. */
export function authErrorMessage(error: unknown): string {
	const code = (error as { code?: string })?.code ?? '';
	switch (code) {
		case 'auth/invalid-email':
			return "L'indirizzo email non è valido.";
		case 'auth/invalid-credential':
		case 'auth/wrong-password':
		case 'auth/user-not-found':
			return 'Email o password non corrette.';
		case 'auth/email-already-in-use':
			return 'Esiste già un account con questa email.';
		case 'auth/weak-password':
			return 'La password deve avere almeno 6 caratteri.';
		case 'auth/too-many-requests':
			return 'Troppi tentativi. Riprova tra qualche minuto.';
		case 'auth/network-request-failed':
			return 'Connessione assente. Controlla la rete e riprova.';
		case 'auth/popup-blocked':
			return 'Il browser ha bloccato la finestra di Google. Consenti i popup e riprova.';
		case 'auth/account-exists-with-different-credential':
			return 'Questa email è già registrata con la password: accedi con email e password.';
		case 'auth/unauthorized-domain':
			return 'Accesso con Google non abilitato su questo indirizzo.';
		case 'auth/operation-not-allowed':
			return "L'accesso con Google non è attivo per questa app.";
		default:
			return 'Qualcosa non ha funzionato. Riprova.';
	}
}
