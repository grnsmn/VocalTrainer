// Forma dei dati in Firebase Realtime Database, nodo /families.

export type Bullet = {
	definition: string;
	/** Durata in battiti del metronomo (non secondi). 0 = senza tempo. */
	duration: number;
};

export type Cycle = {
	bullets: Bullet[];
	duration: number;
};

export type Exercise = {
	id: string;
	name: string;
	description?: string;
	total_duration: number;
	skip_metronome?: boolean;
	cycles: Cycle[];
};

export type Family = {
	/** Nome della categoria, es. "Addominale Diaframmatica" */
	id: string;
	exercises: Exercise[];
};
