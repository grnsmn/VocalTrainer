import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/** Contenitore di pagina: sfondo del tema, area sicura e larghezza massima su desktop. */
export function Screen({
	children,
	scroll = true,
	edges = ['top'],
}: {
	children: ReactNode;
	scroll?: boolean;
	edges?: ('top' | 'bottom')[];
}) {
	const inner = (
		<View className="w-full max-w-[1100px] self-center flex-1 px-5 pt-4 pb-6 gap-4">{children}</View>
	);
	return (
		<SafeAreaView edges={edges} className="flex-1 bg-background">
			{scroll ? (
				<ScrollView contentContainerClassName="grow" showsVerticalScrollIndicator={false}>
					{inner}
				</ScrollView>
			) : (
				inner
			)}
		</SafeAreaView>
	);
}
