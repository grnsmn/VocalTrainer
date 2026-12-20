import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

import { auth } from '@/lib/firebase';

/** On web the same Google popup both signs in and creates the account. */
export const googleAvailable = true;

export function signInWithGoogle() {
	const provider = new GoogleAuthProvider();
	provider.setCustomParameters({ prompt: 'select_account' });
	return signInWithPopup(auth, provider);
}
