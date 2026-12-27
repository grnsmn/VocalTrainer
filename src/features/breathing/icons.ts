import {
	ArrowDown,
	ArrowUp,
	AudioLines,
	Balloon,
	Feather,
	Layers,
	type LucideIcon,
	MicVocal,
	Mouth,
	Pause,
	PersonStanding,
	ScanFace,
	UnfoldHorizontal,
	VenetianMask,
	Vibrate,
	Waves,
	Wind,
} from 'lucide-react-native';

import type { Phase } from './engine';

// Icons reflect what each family's exercises do (data from /families).
// Wind and AudioLines are reserved for the tabs and as fallbacks.
const breathing: Record<string, LucideIcon> = {
	'Addominale Diaframmatica': Balloon,
	Dorsale: PersonStanding,
	'Ginnastica Vocale': ScanFace,
	Intercostale: UnfoldHorizontal,
	'Sostegno del fiato': Feather,
};

const vocal: Record<string, LucideIcon> = {
	Trillo: Vibrate,
	Humming: Waves,
	Gne: VenetianMask,
	'Apertura Vocali': Mouth,
	Solo: MicVocal,
	Triadi: Layers,
};

/** Phase cue that does not rely on color. */
export const phaseIcon: Readonly<Record<Phase, LucideIcon>> = {
	in: ArrowUp,
	out: ArrowDown,
	hold: Pause,
};

export const breathingIcon = (name: string) => breathing[name] ?? Wind;
export const vocalIcon = (name: string) => vocal[name] ?? AudioLines;
