import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

import { auth } from '@/lib/firebase';

/** Sul web Google è disponibile: lo stesso popup accede o crea l'account. */
export const googleAvailable = true;

export function signInWithGoogle() {
	const provider = new GoogleAuthProvider();
	provider.setCustomParameters({ prompt: 'select_account' });
	return signInWithPopup(auth, provider);
}
