import { Platform } from 'react-native';

const LISTENER_PARAMS = [
	'positionX',
	'positionY',
	'positionZ',
	'forwardX',
	'forwardY',
	'forwardZ',
	'upX',
	'upY',
	'upZ',
] as const;

/** Default orientation of a Web Audio listener: facing -Z, up +Y. */
const DEFAULTS: Record<(typeof LISTENER_PARAMS)[number], number> = {
	positionX: 0,
	positionY: 0,
	positionZ: 0,
	forwardX: 0,
	forwardY: 0,
	forwardZ: -1,
	upX: 0,
	upY: 1,
	upZ: 0,
};

/** Inert stand-in for an AudioParam: it holds a value and accepts automation calls. */
function inertParam(defaultValue: number) {
	const param = {
		defaultValue,
		minValue: -3.4028234663852886e38,
		maxValue: 3.4028234663852886e38,
		value: defaultValue,
		automationRate: 'a-rate',
		setValueAtTime: () => param,
		linearRampToValueAtTime: () => param,
		exponentialRampToValueAtTime: () => param,
		setTargetAtTime: () => param,
		setValueCurveAtTime: () => param,
		cancelScheduledValues: () => param,
		cancelAndHoldAtTime: () => param,
	};
	return param;
}

let patched = false;

/**
 * Firefox (and browsers built on it, such as Zen) has no AudioListener
 * positionX/forwardX/upX… parameters. react-native-audio-api reads them when it
 * creates an AudioContext on the web, so creating one throws there. This adds
 * inert stand-ins before the first context is created; the keyboard never
 * moves the listener, so nothing else changes. No effect on iOS, Android, or
 * browsers that already have them.
 */
export function ensureWebAudioListener() {
	if (patched || Platform.OS !== 'web' || typeof window === 'undefined')
		return;
	patched = true;
	const proto = (
		window as unknown as { AudioListener?: { prototype: object } }
	).AudioListener?.prototype;
	if (!proto) return;
	for (const name of LISTENER_PARAMS) {
		if (name in proto) continue;
		const stand = new WeakMap<object, ReturnType<typeof inertParam>>();
		Object.defineProperty(proto, name, {
			configurable: true,
			get(this: object) {
				let param = stand.get(this);
				if (!param) {
					param = inertParam(DEFAULTS[name]);
					stand.set(this, param);
				}
				return param;
			},
		});
	}
}
