import { Eye, EyeOff } from 'lucide-react-native';
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, TextInput, View } from 'react-native';

import { PrimaryButton } from '@/components/Buttons';
import { Screen } from '@/components/Screen';
import { Txt } from '@/components/Txt';
import { authErrorMessage, login, register, resetPassword } from '@/features/auth/store';
import { colors } from '@/theme/colors';

type Mode = 'login' | 'register';

export default function LoginScreen() {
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
			setError('Inserisci email e password.');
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

	const forgot = async () => {
		setError(null);
		if (!email.trim()) {
			setError("Scrivi la tua email, poi premi di nuovo 'Password dimenticata?'.");
			return;
		}
		try {
			await resetPassword(email);
			setInfo('Ti abbiamo inviato un link per reimpostare la password.');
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
									accessibilityLabel="Microfono 3D con note musicali, logo di Vocal Trainer"
									style={{ width: 140, height: 140, borderRadius: 70 }}
								/>
							</View>
						</View>
					</View>

					<Txt variant="title" className="text-[32px] leading-[36px]">
						{mode === 'login' ? 'Bentornato.' : 'La tua voce, ogni giorno.'}
					</Txt>
					<Txt variant="caption" className="text-[15px] leading-[22px] -mt-2">
						{mode === 'login'
							? 'Accedi per riprendere da dove avevi lasciato.'
							: 'Respirazione, vocalizzi e tastiera in un solo posto.'}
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
									{m === 'login' ? 'Accedi' : 'Crea account'}
								</Txt>
							</Pressable>
						))}
					</View>

					<View className="gap-1.5">
						<Txt className="font-body-medium text-[13px] text-muted-foreground">Email</Txt>
						<TextInput
							value={email}
							onChangeText={setEmail}
							placeholder="nome@email.it"
							placeholderTextColor="#7E88A8"
							autoCapitalize="none"
							autoComplete="email"
							keyboardType="email-address"
							inputMode="email"
							accessibilityLabel="Email"
							className={field}
						/>
					</View>
					<View className="gap-1.5">
						<Txt className="font-body-medium text-[13px] text-muted-foreground">Password</Txt>
						<View className="justify-center">
							<TextInput
								value={password}
								onChangeText={setPassword}
								placeholder="Almeno 6 caratteri"
								placeholderTextColor="#7E88A8"
								secureTextEntry={!showPassword}
								autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
								accessibilityLabel="Password"
								onSubmitEditing={submit}
								className={`${field} pr-14`}
							/>
							<Pressable
								onPress={() => setShowPassword(v => !v)}
								accessibilityRole="button"
								accessibilityLabel={showPassword ? 'Nascondi password' : 'Mostra password'}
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
						label={mode === 'login' ? 'Accedi' : 'Crea account'}
						onPress={submit}
						loading={busy}
						disabled={busy}
					/>
					{mode === 'login' && (
						<Pressable onPress={forgot} accessibilityRole="button" className="min-h-11 items-center justify-center">
							<Txt className="font-body-medium text-sm text-primary">Password dimenticata?</Txt>
						</Pressable>
					)}
				</View>
			</Screen>
		</KeyboardAvoidingView>
	);
}
