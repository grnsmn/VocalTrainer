/**
 * Firebase's popup sign-in does not exist on Android and iOS, so the Google
 * button is web-only. Native apps need native Google Sign-In (development
 * build and configured OAuth clients).
 */
export const googleAvailable = false;

export function signInWithGoogle(): Promise<never> {
	return Promise.reject(new Error('Accesso con Google non disponibile su questo dispositivo.'));
}
