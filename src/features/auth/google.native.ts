import { i18n } from '@/i18n';

/**
 * Firebase's popup sign-in does not exist on Android and iOS, so the Google
 * button is web-only. Native apps need native Google Sign-In (development
 * build and configured OAuth clients).
 */
export const googleAvailable = false;

export function signInWithGoogle(): Promise<never> {
	return Promise.reject(new Error(i18n.t('authErrors.googleUnavailable')));
}
