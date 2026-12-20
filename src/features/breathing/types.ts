// Shape of the Firebase Realtime Database /families node.

export type Bullet = {
	definition: string;
	/** Duration in metronome beats (not seconds). 0 = untimed. */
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
	id: string;
	exercises: Exercise[];
};
