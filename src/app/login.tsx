import { Eye, EyeOff } from 'lucide-react-native';
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { PrimaryButton } from '@/components/Buttons';
import { Screen } from '@/components/Screen';
import { Txt } from '@/components/Txt';
import { googleAvailable, signInWithGoogle } from '@/features/auth/google';
import { authErrorMessage, isAuthCancel, login, register, resetPassword } from '@/features/auth/store';
import { colors } from '@/theme/colors';
import { useI18n } from '@/i18n';

type Mode = 'login' | 'register';

/** Google "G" in its brand colors, as required by the sign-in button guidelines. */
function GoogleMark() {
	return (
		<Svg width={20} height={20} viewBox="0 0 48 48">
			<Path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
			<Path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
			<Path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
			<Path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
		</Svg>
	);
}

export default function LoginScreen() {
	const { t } = useI18n();
	const [mode, setMode] = useState<Mode>('login');
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [showPassword, setShowPassword] = useState(false);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [info, setInfo] = useState<string | null>(null);

	const submit = async () => {
		setError(null);
		setInfo(null);
		if (!email.trim() || !password) {
			setError(t('login.emailRequired'));
			return;
		}
		setBusy(true);
		try {
			await (mode === 'login' ? login(email, password) : register(email, password));
		} catch (e) {
			setError(authErrorMessage(e));
		} finally {
			setBusy(false);
		}
	};

	const google = async () => {
		setError(null);
		setInfo(null);
		setBusy(true);
		try {
			await signInWithGoogle();
		} catch (e) {
			if (!isAuthCancel(e)) setError(authErrorMessage(e));
		} finally {
			setBusy(false);
		}
	};

	const forgot = async () => {
		setError(null);
		if (!email.trim()) {
			setError(t('login.resetPrompt'));
			return;
		}
		try {
			await resetPassword(email);
			setInfo(t('login.resetSent'));
		} catch (e) {
			setError(authErrorMessage(e));
		}
	};

	const field =
		'h-[52px] rounded-2xl border border-border bg-card px-4 font-body text-base text-foreground';

	return (
		<KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1">
			<Screen edges={['top', 'bottom']}>
				<View className="w-full max-w-[420px] self-center flex-1 gap-4">
					<View className="items-center my-4">
						<View className="w-[184px] h-[184px] rounded-full border border-border items-center justify-center">
							<View className="w-[158px] h-[158px] rounded-full bg-card items-center justify-center">
								<Image
									source={require('@/assets/splash.png')}
									accessibilityLabel={t('login.logoLabel')}
									style={{ width: 140, height: 140, borderRadius: 70 }}
								/>
							</View>
						</View>
					</View>

					<Txt variant="title" className="text-[32px] leading-[36px]">
						{mode === 'login' ? t('login.welcome') : t('login.createTitle')}
					</Txt>
					<Txt variant="caption" className="text-[15px] leading-[22px] -mt-2">
						{mode === 'login'
							? t('login.loginSubtitle')
							: t('login.registerSubtitle')}
					</Txt>

					<View
						accessibilityRole="tablist"
						className="flex-row h-12 rounded-3xl border border-border bg-card p-1"
					>
						{(['login', 'register'] as const).map(m => (
							<Pressable
								key={m}
								accessibilityRole="tab"
								accessibilityState={{ selected: mode === m }}
								onPress={() => {
									setMode(m);
									setError(null);
								}}
								className={`flex-1 rounded-[20px] items-center justify-center ${mode === m ? 'bg-secondary' : ''}`}
							>
								<Txt className={`font-body-semibold text-sm ${mode === m ? 'text-foreground' : 'text-muted-foreground'}`}>
									{m === 'login' ? t('login.login') : t('login.register')}
								</Txt>
							</Pressable>
						))}
					</View>

					<View className="gap-1.5">
						<Txt className="font-body-medium text-[13px] text-muted-foreground">{t('login.email')}</Txt>
						<TextInput
							value={email}
							onChangeText={setEmail}
							placeholder={t('login.emailPlaceholder')}
							placeholderTextColor="#7E88A8"
							autoCapitalize="none"
							autoComplete="email"
							keyboardType="email-address"
							inputMode="email"
							accessibilityLabel={t('login.email')}
							className={field}
						/>
					</View>
					<View className="gap-1.5">
						<Txt className="font-body-medium text-[13px] text-muted-foreground">{t('login.password')}</Txt>
						<View className="justify-center">
							<TextInput
								value={password}
								onChangeText={setPassword}
								placeholder={t('login.passwordPlaceholder')}
								placeholderTextColor="#7E88A8"
								secureTextEntry={!showPassword}
								autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
								accessibilityLabel={t('login.password')}
								onSubmitEditing={submit}
								className={`${field} pr-14`}
							/>
							<Pressable
								onPress={() => setShowPassword(v => !v)}
								accessibilityRole="button"
								accessibilityLabel={showPassword ? t('login.hidePassword') : t('login.showPassword')}
								className="absolute right-1 w-11 h-11 items-center justify-center"
							>
								{showPassword ? (
									<EyeOff size={20} color={colors.muted} />
								) : (
									<Eye size={20} color={colors.muted} />
								)}
							</Pressable>
						</View>
					</View>

					{error && <Txt className="font-body text-sm text-destructive">{error}</Txt>}
					{info && <Txt className="font-body text-sm text-primary">{info}</Txt>}

					<View className="flex-1 min-h-4" />
					<PrimaryButton
						label={mode === 'login' ? t('login.login') : t('login.register')}
						onPress={submit}
						loading={busy}
						disabled={busy}
					/>
					{googleAvailable && (
						<>
							<View className="flex-row items-center gap-3">
								<View className="flex-1 h-px bg-border" />
								<Txt variant="caption">{t('login.or')}</Txt>
								<View className="flex-1 h-px bg-border" />
							</View>
							<Pressable
								accessibilityRole="button"
								onPress={google}
								disabled={busy}
								className={`h-[52px] rounded-full border border-border bg-card flex-row items-center justify-center gap-3 px-6 active:opacity-80 ${busy ? 'opacity-50' : ''}`}
							>
								<GoogleMark />
								<Txt className="font-body-semibold text-[15px]">{t('login.continueGoogle')}</Txt>
							</Pressable>
						</>
					)}
					{mode === 'login' && (
						<Pressable onPress={forgot} accessibilityRole="button" className="min-h-11 items-center justify-center">
							<Txt className="font-body-medium text-sm text-primary">{t('login.forgotPassword')}</Txt>
						</Pressable>
					)}
				</View>
			</Screen>
		</KeyboardAvoidingView>
	);
}
