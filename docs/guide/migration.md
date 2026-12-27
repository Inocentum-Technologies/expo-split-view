# Migrate to v0.1.0+

Changes you may need to act on when upgrading to `expo-split-view` **0.1.0 or later**. Upgrading
from 0.0.3 or earlier? Read [Migrate to v0.0.4+](/guide/migration-0-0-4) first. For the full list of
changes, see the [changelog](/guide/changelog).

## Breaking: 0.1.0 removes unused API

Nothing changes on screen. These members were removed because nothing in the module used them, so
most apps need no changes at all.

| Removed | Replacement |
| :--- | :--- |
| `useDetailScreenBack()` result `hasIndexInHistory` | Nothing. It no longer gated the back handling; use `showCustomBack`. |
| `useDetailScreenBack()` result `showCustomMobileBack` | `showCustomBack`, which already covers phones and tablets. |
| `useDetailScreenBack()` options `masterRouteName` and `isMasterRoute` | Nothing. They only fed `hasIndexInHistory`. |
| Named exports `SplitViewPlaceholder` and `SplitViewDetail` | `<SplitView.Placeholder>` and `<SplitView.Detail>`. |
| Named export `SplitViewLeftHeaderContext` | `useCustomLeftHeader()`. |

```tsx
// Before
import { SplitViewDetail } from 'expo-split-view';
const { showCustomMobileBack } = useDetailScreenBack();

// After
import { SplitView } from 'expo-split-view';
const { showCustomBack } = useDetailScreenBack();
```

::: warning
TypeScript reports an error for every leftover usage. In plain JavaScript the removed result fields
are `undefined`, so search your project for `hasIndexInHistory`, `showCustomMobileBack`,
`masterRouteName`, `isMasterRoute`, `SplitViewPlaceholder`, `SplitViewDetail` and
`SplitViewLeftHeaderContext`.
:::

### Behavior to be aware of

- **Sidebar back button after a screen regains focus.** The sidebar back button and its fallback
  target now refresh when a screen regains focus, not only when navigation state changes. Previously
  they could show a stale state until the next navigation.
- **Reported pane width with `resizable`.** The width reported by `useSplitViewResize()` and the
  `onMasterListResize*` callbacks is now always capped to 60% of the window, including right after
  the window shrinks. The pane itself was already capped, so nothing moves on screen; only the
  reported number changes.

## Older versions

- [Migrate to v0.0.4+](/guide/migration-0-0-4) — `tabletBreakpoint` moving to `<SplitView>`, the
  0.0.5 back-navigation changes, and `unmountMasterOnPhone`.
