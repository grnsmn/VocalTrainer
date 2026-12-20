// Theme colors for APIs that don't accept classes (navigation, icons, animations).
// Must match the tokens in components/ui/gluestack-ui-provider/config.ts.
export const colors = {
	background: '#0E1325',
	card: '#171E36',
	secondary: '#212A4A',
	border: '#2B3558',
	foreground: '#F2F4FF',
	muted: '#A9B3D3',
	primary: '#8ED1FF',
	onPrimary: '#0E1325',
	/** Tertiary warm accent: breath hold (apnea) and completed checks */
	peach: '#FFB48F',
	/** Exhale phase in the cycle bar */
	exhale: '#5B8BC9',
	/** Completed steps and exercises */
	success: '#6FDB9E',
	danger: '#FF7878',
	/** Vivid phase colors: the step in progress lights up over its regular color */
	primaryVivid: '#3FB6FF',
	exhaleVivid: '#3D7BE8',
	peachVivid: '#FF8E57',
	/** Count-in before an exercise starts: apart from every breathing phase */
	countIn: '#C3B5FF',
} as const;
