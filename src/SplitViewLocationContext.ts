import { createContext } from 'react';

type SplitViewLocation = 'sidebar' | 'pane';

export const SplitViewLocationContext = createContext<SplitViewLocation>('pane');
