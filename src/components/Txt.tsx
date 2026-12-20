import { Text, type TextProps } from 'react-native';

type Variant = 'title' | 'heading' | 'body' | 'label' | 'caption' | 'eyebrow';

const variants: Record<Variant, { base: string; color: string }> = {
	title: { base: 'font-heading text-[28px] leading-[32px]', color: 'text-foreground' },
	heading: { base: 'font-heading text-lg', color: 'text-foreground' },
	body: { base: 'font-body text-base', color: 'text-foreground' },
	label: { base: 'font-body-semibold text-sm', color: 'text-foreground' },
	caption: { base: 'font-body text-[13px]', color: 'text-muted-foreground' },
	eyebrow: { base: 'font-body-semibold text-[11px] tracking-[1.3px] uppercase', color: 'text-foreground' },
};

// A color in className replaces the variant's one (with two color classes the
// winner depends on CSS order, not on the order they are written in).
const COLOR = /(^|\s)text-(foreground|muted-foreground|primary|primary-foreground|destructive|secondary-foreground|background)(\s|$)/;

export function Txt({
	variant = 'body',
	className = '',
	...props
}: TextProps & { variant?: Variant; className?: string }) {
	const v = variants[variant];
	const color = COLOR.test(className) ? '' : v.color;
	return <Text {...props} className={`${v.base} ${color} ${className}`} />;
}
