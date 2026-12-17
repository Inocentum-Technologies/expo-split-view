import { createContext } from 'react';
import type { SplitViewLeftHeaderValueProps } from './types';

// Default is used outside a <SplitView>.
export const SplitViewLeftHeaderContext = createContext<SplitViewLeftHeaderValueProps>({
    canGoBack: false,
    goBack: () => { },
});