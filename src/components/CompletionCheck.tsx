import LottieView from 'lottie-react-native';
import { Check } from 'lucide-react-native';
import { View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { colors } from '@/theme/colors';

import sessionComplete from '@/assets/lottie/session-complete.json';

/** Canvas of the animation: the burst of dots reaches past the green disc. */
const CANVAS = 240;
const DISC = 124;

/**
 * Green check for a finished session. Plays once: the disc pops in, the check
 * draws itself and a burst of dots in the app colors spreads out. With reduced
 * motion it shows the final, still state.
 */
export function CompletionCheck() {
	const reduced = useReducedMotion();
	if (reduced) {
		return (
			<View
				className="rounded-full bg-success items-center justify-center"
				style={{ width: DISC, height: DISC }}
			>
				<Check size={60} color={colors.onPrimary} strokeWidth={2} />
			</View>
		);
	}
	return (
		<LottieView
			source={sessionComplete}
			autoPlay
			loop={false}
			style={{ width: CANVAS, height: CANVAS }}
			webStyle={{ width: CANVAS, height: CANVAS }}
		/>
	);
}
