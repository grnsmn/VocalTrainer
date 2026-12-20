import Constants from 'expo-constants';
import { LogOut } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { Header } from '@/components/Header';
import { Screen } from '@/components/Screen';
import { Txt } from '@/components/Txt';
import { logout, useAuth } from '@/features/auth/store';
import { useNoteNaming } from '@/features/piano/labels';
import { useUi, type Language, type NoteNaming } from '@/features/ui/store';
import { changeAppLanguage, useI18n } from '@/i18n';
import { colors } from '@/theme/colors';

function Row({ label, sub, value, last }: { label: string; sub?: string; value: string; last?: boolean }) {
	return (
		<View className={`flex-row items-center gap-3 min-h-14 px-4 py-2 ${last ? '' : 'border-b border-border'}`}>
			<View className="flex-1">
				<Txt className="font-body-medium text-[15px]">{label}</Txt>
				{sub ? <Txt variant="caption" className="text-xs">{sub}</Txt> : null}
			</View>
			<Txt className="font-body-semibold text-sm">{value}</Txt>
		</View>
	);
}

export default function ProfileScreen() {
	const user = useAuth(s => s.user);
	const language = useUi(s => s.language);
	const { language: resolvedLanguage, t } = useI18n();
	const name = user?.email?.split('@')[0] ?? '';
	const selectedLanguage = language ?? resolvedLanguage;
	const languageOptions: { value: Language; label: string }[] = [
		{ value: 'it', label: t('profile.italian') },
		{ value: 'en', label: t('profile.english') },
	];
	const noteNaming = useNoteNaming();
	const setNoteNaming = useUi(s => s.setNoteNaming);
	const noteNamingOptions: { value: NoteNaming; label: string }[] = [
		{ value: 'italian', label: t('profile.noteNamingItalian') },
		{ value: 'international', label: t('profile.noteNamingInternational') },
	];
	return (
		<Screen edges={['top', 'bottom']}>
			<Header title={t('profile.title')} />
			<View className="flex-row items-center gap-3.5">
				<View className="w-[60px] h-[60px] rounded-full bg-secondary border border-border items-center justify-center">
					<Txt className="font-heading text-2xl">{name.charAt(0).toUpperCase()}</Txt>
				</View>
				<View>
					<Txt className="font-heading text-lg">{name}</Txt>
					<Txt variant="caption">{user?.email}</Txt>
				</View>
			</View>
			<View>
				<Txt variant="eyebrow" className="text-muted-foreground mb-2 ml-1">{t('profile.training')}</Txt>
				<View className="bg-card border border-border rounded-[20px] overflow-hidden">
					<Row label={t('profile.trackVoice')} sub={t('profile.femaleSoon')} value={t('profile.male')} />
					<Row label={t('profile.keepScreenOn')} sub={t('profile.duringExercises')} value={t('profile.active')} />
				</View>
			</View>
			<View>
				<Txt variant="eyebrow" className="text-muted-foreground mb-2 ml-1">{t('profile.language')}</Txt>
				<OptionGroup options={languageOptions} selected={selectedLanguage} onSelect={changeAppLanguage} />
			</View>
			<View>
				<Txt variant="eyebrow" className="text-muted-foreground mb-2 ml-1">{t('profile.noteNaming')}</Txt>
				<OptionGroup options={noteNamingOptions} selected={noteNaming} onSelect={setNoteNaming} />
			</View>
			<View className="flex-1" />
			<Pressable
				onPress={() => logout()}
				accessibilityRole="button"
				className="h-[52px] rounded-full border border-primary flex-row items-center justify-center gap-2 active:opacity-80"
			>
				<LogOut size={20} color={colors.primary} />
				<Txt className="font-body-semibold text-[15px] text-primary">{t('profile.logout')}</Txt>
			</Pressable>
			<Txt variant="caption" className="text-xs text-center">
				Vocal Trainer · {t('common.version')} {Constants.expoConfig?.version}
			</Txt>
			<Txt variant="caption" className="text-xs text-center -mt-3">
				{t('profile.pianoCredit')}
			</Txt>
		</Screen>
	);
}

/** Side-by-side choice between a few options, one selected. */
function OptionGroup<T extends string>({
	options,
	selected,
	onSelect,
}: {
	options: { value: T; label: string }[];
	selected: T;
	onSelect: (value: T) => void;
}) {
	return (
		<View className="flex-row gap-2">
			{options.map(option => {
				const isSelected = selected === option.value;
				return (
					<Pressable
						key={option.value}
						onPress={() => onSelect(option.value)}
						accessibilityRole="radio"
						accessibilityState={{ selected: isSelected }}
						className={`flex-1 min-h-12 px-2 rounded-2xl border items-center justify-center ${isSelected ? 'bg-primary border-primary' : 'bg-card border-border'}`}
					>
						<Txt
							className={`font-body-semibold text-sm text-center ${isSelected ? 'text-primary-foreground' : ''}`}
						>
							{option.label}
						</Txt>
					</Pressable>
				);
			})}
		</View>
	);
}
