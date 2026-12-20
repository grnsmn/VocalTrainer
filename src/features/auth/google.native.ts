/**
 * Su Android e iOS il popup di Firebase non esiste: come su dev, il pulsante
 * Google resta solo sul web. Per averlo nell'app serve il Google Sign-In nativo
 * (development build e client OAuth configurati).
 */
export const googleAvailable = false;

export function signInWithGoogle(): Promise<never> {
	return Promise.reject(new Error('Accesso con Google non disponibile su questo dispositivo.'));
}
