import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { IconButton } from './Buttons';
import { Txt } from './Txt';

export function goBack(fallback: string) {
	if (router.canGoBack()) router.back();
	else router.replace(fallback as never);
}

/** Intestazione delle schermate interne: indietro, sopratitolo e titolo. */
export function Header({
	eyebrow,
	title,
	fallback = '/',
	right,
}: {
	eyebrow?: string;
	title: string;
	fallback?: string;
	right?: ReactNode;
}) {
	return (
		<View className="flex-row items-center gap-3">
			<IconButton icon={ChevronLeft} label="Indietro" onPress={() => goBack(fallback)} />
			<View className="flex-1 min-w-0">
				{eyebrow ? <Txt variant="caption" numberOfLines={1}>{eyebrow}</Txt> : null}
				<Txt className="font-heading text-[22px] leading-[26px]" numberOfLines={2}>
					{title}
				</Txt>
			</View>
			{right}
		</View>
	);
}
