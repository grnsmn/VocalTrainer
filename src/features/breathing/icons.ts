import {
	ArrowUp,
	AudioLines,
	type LucideIcon,
	Mic,
	Music,
	Music2,
	Rows3,
	Spline,
	Waves,
	Wind,
} from 'lucide-react-native';

const breathing: Record<string, LucideIcon> = {
	'Addominale Diaframmatica': Wind,
	Dorsale: Spline,
	'Ginnastica Vocale': AudioLines,
	Intercostale: Rows3,
	'Sostegno del fiato': ArrowUp,
};

const vocal: Record<string, LucideIcon> = {
	Trillo: Waves,
	Humming: Mic,
	Gne: Music2,
	'Apertura Vocali': AudioLines,
	Solo: Music,
	Triadi: Music2,
};

export const breathingIcon = (name: string) => breathing[name] ?? Wind;
export const vocalIcon = (name: string) => vocal[name] ?? AudioLines;
