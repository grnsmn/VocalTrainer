import type { LucideIcon } from 'lucide-react-native';
import { ChevronRight } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { colors } from '@/theme/colors';

import { Txt } from './Txt';

export function IconCircle({ icon: Icon, size = 40 }: { icon: LucideIcon; size?: number }) {
	return (
		<View
			style={{ width: size, height: size, borderRadius: size / 2 }}
			className="bg-secondary items-center justify-center"
		>
			<Icon size={Math.round(size * 0.52)} color={colors.primary} strokeWidth={1.7} />
		</View>
	);
}

/** Card compatta per le righe orizzontali della home. */
export function Tile({
	icon,
	title,
	meta,
	onPress,
}: {
	icon: LucideIcon;
	title: string;
	meta?: string;
	onPress: () => void;
}) {
	return (
		<Pressable
			onPress={onPress}
			accessibilityRole="button"
			className="w-[148px] bg-card border border-border rounded-[20px] p-3.5 gap-2.5 active:opacity-80"
		>
			<View className="flex-row items-center justify-between">
				<IconCircle icon={icon} size={36} />
				{meta ? <Txt variant="caption" className="text-xs">{meta}</Txt> : null}
			</View>
			<Txt className="font-heading text-[15px] leading-[18px]">{title}</Txt>
		</Pressable>
	);
}

/** Riga di elenco con icona, titolo, sottotitolo e freccia. */
export function ListRow({
	icon,
	leading,
	title,
	subtitle,
	trailing,
	highlighted,
	onPress,
}: {
	icon?: LucideIcon;
	leading?: React.ReactNode;
	title: string;
	subtitle?: string;
	trailing?: React.ReactNode;
	highlighted?: boolean;
	onPress?: () => void;
}) {
	return (
		<Pressable
			onPress={onPress}
			disabled={!onPress}
			accessibilityRole={onPress ? 'button' : undefined}
			className={`flex-row items-center gap-3.5 bg-card rounded-[20px] px-4 py-3 border active:opacity-80 ${highlighted ? 'border-primary' : 'border-border'}`}
		>
			{leading ?? (icon ? <IconCircle icon={icon} size={44} /> : null)}
			<View className="flex-1 min-w-0">
				<Txt className="font-heading text-[17px] leading-[22px]">{title}</Txt>
				{subtitle ? (
					<Txt variant="caption" numberOfLines={1} className="mt-0.5">
						{subtitle}
					</Txt>
				) : null}
			</View>
			{trailing ?? (onPress ? <ChevronRight size={20} color={colors.muted} /> : null)}
		</Pressable>
	);
}
