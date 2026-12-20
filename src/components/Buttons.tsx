import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, type PressableProps, View } from 'react-native';

import { colors } from '@/theme/colors';

import { Txt } from './Txt';

export function PrimaryButton({
	label,
	icon: Icon,
	loading,
	className = '',
	...props
}: PressableProps & { label: string; icon?: LucideIcon; loading?: boolean; className?: string }) {
	return (
		<Pressable
			accessibilityRole="button"
			{...props}
			className={`h-[54px] rounded-full bg-primary flex-row items-center justify-center gap-2.5 px-6 active:opacity-80 ${props.disabled ? 'opacity-50' : ''} ${className}`}
		>
			{loading ? (
				<ActivityIndicator color={colors.onPrimary} />
			) : (
				<>
					{Icon && <Icon size={20} color={colors.onPrimary} fill={colors.onPrimary} />}
					<Txt className="font-body-semibold text-base text-primary-foreground">{label}</Txt>
				</>
			)}
		</Pressable>
	);
}

export function SecondaryButton({
	label,
	className = '',
	...props
}: PressableProps & { label: string; className?: string }) {
	return (
		<Pressable
			accessibilityRole="button"
			{...props}
			className={`h-[52px] rounded-full border border-border bg-card items-center justify-center px-6 active:opacity-80 ${className}`}
		>
			<Txt className="font-body-semibold text-[15px]">{label}</Txt>
		</Pressable>
	);
}

export function IconButton({
	icon: Icon,
	label,
	size = 44,
	filled,
	className = '',
	...props
}: PressableProps & {
	icon: LucideIcon;
	label: string;
	size?: number;
	filled?: boolean;
	className?: string;
}) {
	return (
		<Pressable
			accessibilityRole="button"
			accessibilityLabel={label}
			hitSlop={8}
			{...props}
			style={{ width: size, height: size, borderRadius: size / 2 }}
			className={`items-center justify-center active:opacity-70 ${filled ? 'bg-primary' : 'bg-secondary border border-border'} ${props.disabled ? 'opacity-35' : ''} ${className}`}
		>
			<Icon
				size={Math.round(size * 0.42)}
				color={filled ? colors.onPrimary : colors.foreground}
				fill={filled ? colors.onPrimary : 'transparent'}
			/>
		</Pressable>
	);
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
	return <View className={`bg-card border border-border rounded-[20px] p-4 ${className}`}>{children}</View>;
}
