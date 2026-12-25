export const TOPICS = ['scales', 'modes', 'intervals', 'arpeggios'] as const;
export type TopicId = (typeof TOPICS)[number];

/** How the app builds the notes of a type's pattern, in any key. */
export type Pattern =
	/** Up through these intervals from the tonic to the octave, and back down */
	| {
			readonly kind: 'run';
			readonly steps: readonly string[];
			/** When the way down differs from the way up, from low to high */
			readonly stepsDown?: readonly string[];
	  }
	/** Every semitone up to the octave and back */
	| { readonly kind: 'chromatic' }
	/** The interval on each degree of the major scale that has it, up then down */
	| { readonly kind: 'interval'; readonly interval: string };

export type ExerciseType = {
	readonly id: string;
	readonly topic: TopicId;
	readonly pattern: Pattern;
	/** Key signature, counted in fifths from the major key on the same tonic */
	readonly signature: number;
	/** Chord that gives the pitch, as intervals from the tonic */
	readonly chord: readonly string[];
};

const MAJOR = ['1P', '3M', '5P'];
const MINOR = ['1P', '3m', '5P'];
const DIMINISHED = ['1P', '3m', '5d'];
const AUGMENTED = ['1P', '3M', '5A'];

const MINOR_SIGNATURE = -3;
const NATURAL_MINOR = ['1P', '2M', '3m', '4P', '5P', '6m', '7m'];

const run = (
	topic: TopicId,
	steps: string,
	signature: number,
	chord: readonly string[],
) => ({
	topic,
	pattern: { kind: 'run', steps: steps.split(' ') } as Pattern,
	signature,
	chord,
});

const interval = (name: string) => ({
	topic: 'intervals' as const,
	pattern: { kind: 'interval', interval: name } as Pattern,
	signature: 0,
	chord: MAJOR,
});

/** Every exercise type, in the order they are listed in their topic. */
export const EXERCISE_TYPES = [
	{ id: 'major', ...run('scales', '1P 2M 3M 4P 5P 6M 7M', 0, MAJOR) },
	{
		id: 'naturalMinor',
		...run('scales', NATURAL_MINOR.join(' '), MINOR_SIGNATURE, MINOR),
	},
	{
		id: 'harmonicMinor',
		...run('scales', '1P 2M 3m 4P 5P 6m 7M', MINOR_SIGNATURE, MINOR),
	},
	{
		id: 'melodicMinor',
		topic: 'scales',
		// It comes down as the natural minor
		pattern: {
			kind: 'run',
			steps: ['1P', '2M', '3m', '4P', '5P', '6M', '7M'],
			stepsDown: NATURAL_MINOR,
		},
		signature: MINOR_SIGNATURE,
		chord: MINOR,
	},
	{ id: 'majorPentatonic', ...run('scales', '1P 2M 3M 5P 6M', 0, MAJOR) },
	{
		id: 'minorPentatonic',
		...run('scales', '1P 3m 4P 5P 7m', MINOR_SIGNATURE, MINOR),
	},
	{
		id: 'blues',
		...run('scales', '1P 3m 4P 5d 5P 7m', MINOR_SIGNATURE, MINOR),
	},
	{
		id: 'chromatic',
		topic: 'scales',
		pattern: { kind: 'chromatic' },
		signature: 0,
		chord: MAJOR,
	},

	{ id: 'ionian', ...run('modes', '1P 2M 3M 4P 5P 6M 7M', 0, MAJOR) },
	{ id: 'dorian', ...run('modes', '1P 2M 3m 4P 5P 6M 7m', -2, MINOR) },
	{ id: 'phrygian', ...run('modes', '1P 2m 3m 4P 5P 6m 7m', -4, MINOR) },
	{ id: 'lydian', ...run('modes', '1P 2M 3M 4A 5P 6M 7M', 1, MAJOR) },
	{ id: 'mixolydian', ...run('modes', '1P 2M 3M 4P 5P 6M 7m', -1, MAJOR) },
	{ id: 'aeolian', ...run('modes', '1P 2M 3m 4P 5P 6m 7m', -3, MINOR) },
	{ id: 'locrian', ...run('modes', '1P 2m 3m 4P 5d 6m 7m', -5, DIMINISHED) },

	{ id: 'minorSecond', ...interval('2m') },
	{ id: 'majorSecond', ...interval('2M') },
	{ id: 'minorThird', ...interval('3m') },
	{ id: 'majorThird', ...interval('3M') },
	{ id: 'fourth', ...interval('4P') },
	{ id: 'fifth', ...interval('5P') },
	{ id: 'minorSixth', ...interval('6m') },
	{ id: 'majorSixth', ...interval('6M') },
	{ id: 'minorSeventh', ...interval('7m') },
	{ id: 'majorSeventh', ...interval('7M') },
	{ id: 'octave', ...interval('8P') },

	{ id: 'majorTriad', ...run('arpeggios', '1P 3M 5P', 0, MAJOR) },
	{
		id: 'minorTriad',
		...run('arpeggios', '1P 3m 5P', MINOR_SIGNATURE, MINOR),
	},
	{
		id: 'diminishedTriad',
		...run('arpeggios', '1P 3m 5d', MINOR_SIGNATURE, DIMINISHED),
	},
	{ id: 'augmentedTriad', ...run('arpeggios', '1P 3M 5A', 0, AUGMENTED) },
	{
		id: 'dominantSeventh',
		...run('arpeggios', '1P 3M 5P 7m', -1, [...MAJOR, '7m']),
	},
	{
		id: 'majorSeventhChord',
		...run('arpeggios', '1P 3M 5P 7M', 0, [...MAJOR, '7M']),
	},
	{
		id: 'minorSeventhChord',
		...run('arpeggios', '1P 3m 5P 7m', MINOR_SIGNATURE, [...MINOR, '7m']),
	},
] as const satisfies readonly ExerciseType[];

export type ExerciseTypeId = (typeof EXERCISE_TYPES)[number]['id'];
export type CatalogType = ExerciseType & { readonly id: ExerciseTypeId };

const TYPES: readonly CatalogType[] = EXERCISE_TYPES;

export const isTopicId = (value: unknown): value is TopicId =>
	TOPICS.some(topic => topic === value);

export const isExerciseTypeId = (value: unknown): value is ExerciseTypeId =>
	TYPES.some(type => type.id === value);

export const typesOf = (topic: TopicId): CatalogType[] =>
	TYPES.filter(type => type.topic === topic);

export const findType = (id: unknown): CatalogType | undefined =>
	TYPES.find(type => type.id === id);
