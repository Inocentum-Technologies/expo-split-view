import {
    Stack,
    useNavigation,
    useRouter,
    useTheme,
    type NativeStackNavigationOptions,
} from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useCallback, useMemo } from 'react';
import type { SplitViewPlaceholderProps } from './types';
import { useIsTablet } from './SplitViewBreakpointContext';
import { useSplitViewFallbackRoute } from './SplitViewFallbackContext';
import { HeaderBackButton } from './HeaderBackButton';
import { resolveStackBack, useNavigatorStackState } from './navigationState';

// Stable references so <Stack.Screen> only re-applies options when the mode changes.
const renderNoHeaderLeft = () => null;
const PHONE_OPTIONS: NativeStackNavigationOptions = { headerBackVisible: true };
const TABLET_OPTIONS: NativeStackNavigationOptions = {
    headerBackVisible: false,
    headerLeft: renderNoHeaderLeft,
};

export function SplitViewPlaceholder({
    masterList,
    placeholderText = 'Select an item from the left pane',
    placeholder,
    placeholderContainerStyle,
    placeholderTextStyle,
    placeholderStackOptions,
    hidePlaceholderHeader = false,
}: SplitViewPlaceholderProps) {
    const theme = useTheme();
    // The breakpoint is configured once, on the parent <SplitView>.
    // Re-renders only when the window width crosses it, not on every resize tick.
    const isTablet = useIsTablet();
    const navigation = useNavigation();
    const router = useRouter();
    const fallbackRoute = useSplitViewFallbackRoute();

    // Only this pane stack's own history gives its header a back button. A parent that can
    // go back but renders no header back target (a Tabs navigator) leaves this header with
    // no arrow, so the module injects its own whenever the pane stack sits at its root.
    const { canGoBack } = useNavigatorStackState(navigation);

    // Inject whenever the pane stack is at its root and there is anywhere to go:
    // a resolved fallback, or real history in a parent navigator.
    const showCustomBack =
        !isTablet && !canGoBack && (fallbackRoute !== null || navigation.canGoBack());

    const onBack = useCallback(() => {
        // Pop the screen that pushed the split view when that history exists; otherwise
        // dismiss to the section's logical parent (reload / direct URL).
        const action = resolveStackBack(navigation.getState(), {
            // Parent-inclusive on purpose, unlike the pane-only default.
            hasHistory: navigation.canGoBack(),
            hasFallback: fallbackRoute !== null,
        });
        if (action === 'pop') {
            router.back();
        } else if (action === 'fallback' && fallbackRoute) {
            router.dismissTo(fallbackRoute);
        }
    }, [navigation, router, fallbackRoute]);

    const phoneOptions = useMemo<NativeStackNavigationOptions>(() => {
        if (!showCustomBack) return PHONE_OPTIONS;
        return {
            headerBackVisible: false,
            headerLeft: () => <HeaderBackButton onPress={onBack} />,
        };
    }, [showCustomBack, onBack]);

    const tabletOptions = useMemo<NativeStackNavigationOptions>(() => {
        if (!hidePlaceholderHeader && !placeholderStackOptions) return TABLET_OPTIONS;
        return {
            ...TABLET_OPTIONS,
            ...(hidePlaceholderHeader ? { headerShown: false } : undefined),
            ...placeholderStackOptions,
        };
    }, [hidePlaceholderHeader, placeholderStackOptions]);

    // If phone, render the Master List inside the full-screen stack
    if (!isTablet) {
        return (
            <>
                <Stack.Screen options={phoneOptions} />
                {masterList}
            </>
        );
    }

    // If tablet, render custom placeholder if passed, else default placeholder view
    return (
        <>
            <Stack.Screen options={tabletOptions} />
            {placeholder ?? (
                <View
                    style={[
                        styles.container,
                        { backgroundColor: theme?.colors?.background ?? '#ffffff' },
                        placeholderContainerStyle,
                    ]}
                >
                    <Text
                        style={[
                            styles.text,
                            { color: theme?.dark ? '#8E8E93' : '#888888' },
                            placeholderTextStyle,
                        ]}
                    >
                        {placeholderText}
                    </Text>
                </View>
            )}
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    text: {
        fontSize: 16,
    },
});
