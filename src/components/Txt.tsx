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

// Un colore passato in className sostituisce quello della variante (due classi
// di colore insieme vincerebbero in base all'ordine nel CSS, non a quello scritto).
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
