import { getLocales } from 'expo-localization';
import { I18n } from 'i18n-js';

import { useUi, type Language } from '@/features/ui/store';

import { en, it } from './translations';

export const i18n = new I18n({ it, en });
i18n.defaultLocale = 'it';
i18n.enableFallback = true;
i18n.locale = 'it';

export function deviceLanguage(): Language {
	const code = getLocales()[0]?.languageCode;
	return code?.startsWith('en') ? 'en' : 'it';
}

export function setAppLanguage(language: Language) {
	i18n.locale = language;
}

export function changeAppLanguage(language: Language) {
	setAppLanguage(language);
	useUi.getState().setLanguage(language);
}

const breathingTextEn: Record<string, string> = {
	'inspirare': 'Inhale',
	'inspira': 'Inhale',
	'espirare': 'Exhale',
	'espira': 'Exhale',
	'apnea': 'Hold',
	'passo': 'Step',
};

export function translateBreathingText(text: string): string {
	if (i18n.locale !== 'en') return text;
	const normalized = text.trim().toLowerCase();
	return breathingTextEn[normalized] ?? text;
}

export function useI18n() {
	const language = useUi(s => s.language);
	const resolvedLanguage = language ?? deviceLanguage();
	setAppLanguage(resolvedLanguage);
	const t = (key: string, options?: Record<string, unknown>) => i18n.t(key, options);
	return { language: resolvedLanguage, t };
}
