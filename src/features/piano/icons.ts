import {
	Activity,
	type LucideIcon,
	MoveVertical,
	Palette,
	TrendingUp,
} from 'lucide-react-native';

import type { TopicId } from './catalog';

export const TOPIC_ICONS: Record<TopicId, LucideIcon> = {
	scales: TrendingUp,
	modes: Palette,
	intervals: MoveVertical,
	arpeggios: Activity,
};
