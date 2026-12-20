import { getDownloadURL, list, ref, type StorageReference } from 'firebase/storage';

import { storage } from '@/lib/firebase';

/** Per ora esistono solo le tracce per voce maschile. */
export const VOICE = 'Uomo';

export const vocalCategories: string[] = (process.env.EXPO_PUBLIC_CATEGORY_LIST ?? '')
	.split(',')
	.map((s: string) => s.trim())
	.filter(Boolean) as string[];

/** "Apertura Vocali" -> cartella "AperturaVocali" su Storage. */
export const folderOf = (category: string) => category.replace(/\s+/g, '');

export type Track = { title: string; ref: StorageReference };

/** "Traccia 3 ..." ricavato dal nome del file, come nell'app attuale. */
export function trackTitle(fileName: string): string | null {
	const clean = fileName.replace('- uomini', '');
	return clean.match(/\btraccia\s(?:\d{1,3}(?:\s\w+)*)\b/i)?.[0] ?? null;
}

export async function listTracks(category: string): Promise<Track[]> {
	const base = process.env.EXPO_PUBLIC_STORAGE_PATH ?? '';
	const folder = ref(storage, `${base}/${VOICE}/${folderOf(category)}`);
	const res = await list(folder);
	return res.items
		.map(item => ({ title: trackTitle(item.name) ?? '', ref: item }))
		.filter(t => t.title)
		.sort((a, b) => a.title.localeCompare(b.title, 'it', { numeric: true }));
}

export const trackUrl = (track: Track) => getDownloadURL(track.ref);
