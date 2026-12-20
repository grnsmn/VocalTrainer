import { View } from 'react-native';

/** Barra a segmenti: fatti (chiari), corrente (azzurro), da fare (bordo). */
export function ProgressSegments({ total, current }: { total: number; current: number }) {
	return (
		<View className="flex-row gap-1" accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: total, now: current + 1 }}>
			{Array.from({ length: total }, (_, i) => (
				<View
					key={i}
					className={`flex-1 h-1.5 rounded-full ${i < current ? 'bg-foreground' : i === current ? 'bg-primary' : 'bg-border'}`}
				/>
			))}
		</View>
	);
}
