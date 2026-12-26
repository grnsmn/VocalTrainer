import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useLocalSearchParams } from 'expo-router';
import { Pause, Play, Square } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconButton } from '@/components/Buttons';
import { Header } from '@/components/Header';
import { Screen } from '@/components/Screen';
import { Txt } from '@/components/Txt';
import { useProgress } from '@/features/progress/store';
import { listTracks, type Track, trackUrl } from '@/features/vocal/api';
import { colors } from '@/theme/colors';
import { i18n, useI18n } from '@/i18n';

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** Part of a track to hear for the day to count: stopping near the end is fine */
const LISTENED_SHARE = 0.9;

export default function TracksScreen() {
	const { t } = useI18n();
	const { category } = useLocalSearchParams<{ category: string }>();
	// Tracks remember their category, so switching category shows the loading
	// state again without resetting state inside the effect.
	const [loaded, setLoaded] = useState<{ cat: string; tracks: Track[] } | null>(null);
	const tracks = loaded?.cat === category ? loaded.tracks : null;
	const [error, setError] = useState<string | null>(null);
	const [selected, setSelected] = useState<string | null>(null);
	const [loadingUrl, setLoadingUrl] = useState(false);
	const player = useAudioPlayer(null);
	const status = useAudioPlayerStatus(player);
	const setLast = useProgress(s => s.setLast);
	const markTrained = useProgress(s => s.markTrained);

	useEffect(() => {
		let alive = true;
		const cat = category ?? '';
		listTracks(cat)
			.then(t => alive && setLoaded({ cat, tracks: t }))
			.catch(() => alive && setError(i18n.t('vocal.loadError')));
		return () => {
			alive = false;
		};
	}, [category]);

	const playTrack = async (track: Track) => {
		if (selected === track.title) {
			if (status.playing) player.pause();
			else player.play();
			return;
		}
		setSelected(track.title);
		setLoadingUrl(true);
		try {
			const uri = await trackUrl(track);
			player.replace({ uri });
			player.play();
			setLast({ kind: 'vocal', category: category ?? '', title: `${category} · ${track.title}`, subtitle: t('vocal.guideTracks') });
		} catch {
			setError(t('vocal.playError'));
			setSelected(null);
		} finally {
			setLoadingUrl(false);
		}
	};

	const stop = () => {
		player.pause();
		player.seekTo(0);
		setSelected(null);
	};

	const progress = status.duration ? status.currentTime / status.duration : 0;
	const listened = selected !== null && progress >= LISTENED_SHARE;
	useEffect(() => {
		if (listened) markTrained();
	}, [listened, markTrained]);

	return (
		<View className="flex-1 bg-background">
			<Screen>
				<Header eyebrow={t('vocal.guideTracks')} title={category ?? ''} fallback="/vocal" />
				{!tracks && !error && <ActivityIndicator color={colors.primary} className="mt-8" />}
				{error && <Txt className="font-body text-destructive">{error}</Txt>}
				{tracks?.length === 0 && <Txt variant="caption">{t('vocal.noTracks')}</Txt>}
				<View className="gap-2">
					{tracks?.map(track => {
						const isSel = selected === track.title;
						const isPlaying = isSel && status.playing;
						return (
							<Pressable
								key={track.title}
								onPress={() => playTrack(track)}
								accessibilityRole="button"
								accessibilityLabel={`${isPlaying ? t('vocal.pauseTrack') : t('vocal.playTrack')} ${track.title}`}
								className={`flex-row items-center gap-3.5 rounded-[20px] px-4 py-3 border active:opacity-80 ${isSel ? 'bg-secondary border-primary' : 'bg-card border-border'}`}
							>
								<View className={`w-10 h-10 rounded-full items-center justify-center ${isSel ? 'bg-primary' : 'bg-secondary'}`}>
									{isSel && (loadingUrl || status.isBuffering) ? (
										<ActivityIndicator color={colors.onPrimary} size="small" />
									) : isPlaying ? (
										<Pause size={18} color={colors.onPrimary} fill={colors.onPrimary} />
									) : (
										<Play size={18} color={isSel ? colors.onPrimary : colors.primary} fill={isSel ? colors.onPrimary : colors.primary} />
									)}
								</View>
								<View className="flex-1">
									<Txt className="font-heading text-base capitalize">{track.title}</Txt>
									{isSel && <Txt className="font-body-semibold text-xs text-primary">{isPlaying ? t('vocal.playing') : t('vocal.paused')}</Txt>}
								</View>
							</Pressable>
						);
					})}
				</View>
			</Screen>

			{selected && (
				<SafeAreaView edges={['bottom']} className="bg-background">
					<View className="mx-3 mb-2 bg-secondary border border-border rounded-3xl pl-4 pr-3 py-2.5 w-auto max-w-[1060px] self-stretch md:self-center md:w-full">
						<View className="flex-row items-center gap-3">
							<Txt className="flex-1 font-heading text-[15px] capitalize" numberOfLines={1}>
								{selected}
								<Txt variant="caption" className="text-xs">{`   ${fmt(status.currentTime)} / ${fmt(status.duration || 0)}`}</Txt>
							</Txt>
							<IconButton
								icon={status.playing ? Pause : Play}
								label={status.playing ? t('common.pause') : t('common.resume')}
								filled
								onPress={() => (status.playing ? player.pause() : player.play())}
							/>
							<IconButton icon={Square} label={t('common.stop')} onPress={stop} />
						</View>
						<View className="h-1 rounded-full bg-border mt-1">
							<View className="h-1 rounded-full bg-foreground" style={{ width: `${Math.round(progress * 100)}%` }} />
						</View>
					</View>
				</SafeAreaView>
			)}
		</View>
	);
}
