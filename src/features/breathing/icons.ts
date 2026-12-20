import {
	AudioLines,
	Balloon,
	Feather,
	Layers,
	type LucideIcon,
	MicVocal,
	Mouth,
	PersonStanding,
	ScanFace,
	UnfoldHorizontal,
	VenetianMask,
	Vibrate,
	Waves,
	Wind,
} from 'lucide-react-native';

// Icone scelte da cosa fanno gli esercizi di ogni famiglia (dati da /families).
// Wind e AudioLines restano solo per le tab e come ripiego.
const breathing: Record<string, LucideIcon> = {
	'Addominale Diaframmatica': Balloon, // la pancia si gonfia e si svuota
	Dorsale: PersonStanding, // postura: schiena a parete, prono, aria verso le spalle
	'Ginnastica Vocale': ScanFace, // sbadiglio, mandibola, muscoli del viso
	Intercostale: UnfoldHorizontal, // costole che si aprono e restano aperte
	'Sostegno del fiato': Feather, // soffio lungo e controllato
};

const vocal: Record<string, LucideIcon> = {
	Trillo: Vibrate, // labbra che vibrano
	Humming: Waves, // risonanza a bocca chiusa
	Gne: VenetianMask, // risonanza "in maschera"
	'Apertura Vocali': Mouth, // apertura della bocca sulle vocali
	Solo: MicVocal, // voce sola
	Triadi: Layers, // tre note sovrapposte
};

export const breathingIcon = (name: string) => breathing[name] ?? Wind;
export const vocalIcon = (name: string) => vocal[name] ?? AudioLines;
