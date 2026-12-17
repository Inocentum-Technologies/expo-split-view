---
name: expo-split-view-integration
description: Integrate expo-split-view into an Expo Router project to get an adaptive master-detail layout. Use when adding a tablet/desktop split view, a two-pane list + detail screen, a resizable sidebar, or when the user mentions expo-split-view, SplitView, or master-detail navigation in an expo-router app.
---

# Integrate expo-split-view

`expo-split-view` renders a master list in a left pane and a real expo-router `<Stack />` in the right pane on tablets/desktop, and collapses to a normal full-screen stack on phones — without unmounting, so scroll position, search text, and input state survive rotation.

Work through the steps in order. Do not skip Preflight: most integration failures come from a routing shape that does not match the app, not from the API.

All paths below are relative to the **consumer** project root. The package ships raw TypeScript (`main: index.ts`), so Metro must transpile it — do not add it to an exclusion list.

## 1. Preflight

Check, and stop and report if any fails:

| Check | Requirement |
| :--- | :--- |
| Routing library | **Expo Router only.** Standalone `react-navigation` is not supported. |
| `expo`, `expo-router` | `>=56.0.0 <59.0.0` |
| `react-native` | `>=0.85.3 <0.89.0` |
| `react` | `>=19.2.3` |
| `react-native-safe-area-context` | present (comes with expo-router) |
| Root component tree | must render `<SafeAreaProvider>` somewhere above the app |

If versions are out of range, report it — do not silently upgrade a consumer's dependencies.

Install:

```bash
npx expo install expo-split-view
```

Then, in `app.json`:

```json
{
  "expo": {
    "orientation": "default",
    "plugins": ["expo-router", "expo-split-view"]
  }
}
```

- `orientation: "default"` — without it the device cannot rotate into the widths that make the split view meaningful.
- The `expo-split-view` plugin only sets `ios.supportsTablet: true` (accepts `{ "supportsTablet": false }` to opt out). Without it, iOS letterboxes the app in an iPhone container and the tablet layout never triggers.

## 2. Pick the routing shape

| Shape | Use when | Layout file |
| :--- | :--- | :--- |
| **Root group** | The split view is (most of) the app | `app/(group)/_layout.tsx` |
| **Nested group** | Reached from a dashboard/home stack | `app/<section>/_layout.tsx` inside an existing `<Stack>` |
| **Tab** | Split view is one tab among others | `app/(tabs)/<section>/_layout.tsx` |

Pick nested when the route folder is entered from another screen, root when the group owns the entry URL. See `references/recipes.md` for the complete file set of each shape.

## 3. Scaffold the core contract

Every shape needs the same four pieces. Get these exact before adding anything optional.

**a. Layout coordinator** — `app/items/_layout.tsx`

```tsx
import { SplitView } from 'expo-split-view';
import { MasterList } from '@/components/MasterList';

export const unstable_settings = { anchor: 'index' };

export default function ItemsLayout() {
  return <SplitView masterList={<MasterList />} />;
}
```

`unstable_settings = { anchor: 'index' }` makes expo-router rebuild the missing routes on web reload / direct URL. Without it, back navigation depends entirely on the module's fallbacks. On expo-router 56 the key is `initialRouteName`.

**b. Pane root** — `app/items/index.tsx`

```tsx
import { SplitView } from 'expo-split-view';
import { MasterList } from '@/components/MasterList';

export default function ItemsIndex() {
  return (
    <SplitView.Placeholder
      masterList={<MasterList />}
      placeholderText="Select an item from the list to view its details."
    />
  );
}
```

**c. Master list** — `components/MasterList.tsx`

```tsx
import { FlatList, Text, TouchableOpacity } from 'react-native';
import { useSplitView } from 'expo-split-view';

export function MasterList({ items }: { items: { id: string; title: string }[] }) {
  const { navigate } = useSplitView();
  return (
    <FlatList
      data={items}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <TouchableOpacity onPress={() => navigate(`/items/${item.id}`)}>
          <Text>{item.title}</Text>
        </TouchableOpacity>
      )}
    />
  );
}
```

**d. Detail screen** — `app/items/[id]/index.tsx`

```tsx
import { useLocalSearchParams } from 'expo-router';
import { SplitView } from 'expo-split-view';

export default function ItemDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <SplitView.Detail backOptions={{ title: `Item #${id}`, fallbackRoute: '/items' }}>
      <ItemBody id={id} />
    </SplitView.Detail>
  );
}
```

## 4. Non-negotiable rules

These are the mistakes that break the layout; check each one against what you wrote.

1. **The pane root route must be named `index`.** Root detection matches the route name `index`; a differently named root changes tablet `navigate()` behavior.
2. **Do not render another `<Stack>` in the same layout.** `<SplitView>` owns it. Screens configure themselves with `<Stack.Screen>` or `navigation.setOptions`.
3. **Navigate from the master list only with `navigate()` from `useSplitView()`.** On tablet it replaces (so history never piles up); on phone it pushes. Calling `router.push` directly from a master list row breaks the tablet behavior.
4. **Use `<SplitView.Detail>` only when the screen root is a plain `View`.** If the root is a `ScrollView`/`FlatList`/`KeyboardAvoidingView`, call `useDetailScreenBack()` and spread `panHandlers` on that root instead — otherwise the edge-swipe gesture is lost.
5. **`tabletBreakpoint` belongs on `<SplitView>` only.** It was removed from `Placeholder` and the hooks; they read it from context (and silently default to `768` outside a `<SplitView>` if the code is plain JS).
6. **Memoize `renderBackIcon` and `isMasterRoute`.** New identities re-apply header options or re-subscribe every render. `onFallback` is exempt.

## 5. Add optional features

Only add what the user asked for. Each is independent.

**Sidebar header (outer back navigation)** — `leftHeader` coordinates back with the *outer* navigator, never popping right-pane screens:

```tsx
<SplitView masterList={<MasterList />} leftHeader leftHeaderTitle="Employees" />
```

Use `useCustomLeftHeader()` instead when building your own header inside the master list; it returns `{ canGoBack, goBack }` and is a no-op only outside a `<SplitView>` (it works on phones too).

**Resizable pane with persistence:**

```tsx
<SplitView
  masterList={<MasterList />}
  resizable
  masterListWidth={width}
  masterListDefaultWidth={320}
  onMasterListResizeEnd={(w) => AsyncStorage.setItem('sidebarWidth', String(w))}
/>
```

`masterListWidth` is the *starting* value; a later prop change is adopted without firing callbacks, which is how a persisted width is restored. Persist from `onMasterListResizeEnd`, never from `onMasterListResize` (fires continuously).

**Placeholder content:**

```tsx
<SplitView.Placeholder
  masterList={<MasterList />}
  placeholder={<EmptyState />}
  placeholderStackOptions={{ headerTitle: 'Employees', headerTintColor: '#4F46E5' }}
/>
```

`placeholderStackOptions` and `hidePlaceholderHeader` are **tablet-only**; the phone master-list screen keeps its real header so back navigation works.

**Avoid the double mount on phones:**

```tsx
<SplitView masterList={<MasterList />} unmountMasterOnPhone />
```

By default the master list is mounted twice on phones (hidden left pane + placeholder), so effects and fetches run twice. This removes the hidden copy at the cost of losing sidebar state across the breakpoint.

## 6. Verify

Run the project's typecheck (`npx tsc --noEmit` or the app's script) and confirm:

- [ ] **Phone:** list renders full-screen; tapping a row pushes the detail; back returns to the list; edge swipe works.
- [ ] **Tablet:** list on the left, detail on the right; tapping a second row **replaces** the detail, and back does not cycle through previously viewed items.
- [ ] **Tablet empty state:** the placeholder is still the pane root; the placeholder shows no native back arrow.
- [ ] **Web:** resize the window across the breakpoint — no remount, no state loss; reload on a detail URL still shows a back button.
- [ ] **Inset check:** no tall blank gap above the headers. If there is, `safeAreaEdges` is over-applied (see below).
- [ ] Effects in the master list are not duplicated on tablet.

## 7. When it misbehaves

Read `references/troubleshooting.md` — it maps symptoms (double top padding, back exits the app, master list state lost on rotation, no back button after reload, sub-pages stacking up) to cause and fix.

Two defaults cause most reports:

- `safeAreaEdges` defaults to `['left','right','bottom']` and deliberately excludes `'top'`, because the pane's `<Stack>` already applies the status-bar inset. Adding `'top'` double-pads. Pass `[]` when a parent navigator already handles insets (see the nested recipe).
- `leftHeader` adds `insets.top` itself, so combining it with `safeAreaEdges` containing `'top'` also double-pads.

## Reference files

- `references/api.md` — every export, prop, option, and return value with defaults.
- `references/recipes.md` — full code for the three routing shapes, tabs, sub-pages, resizable persistence, custom handle, custom left header, and the hook-based detail screen.
- `references/troubleshooting.md` — symptom → cause → fix.

## Maintaining this skill

This skill describes behavior, not a version. It does not need an update when internal code changes, when bugs are fixed, or when features are added that don't affect what it already tells an agent to do.

Update it only when the information an agent acts on is no longer true:

| Change in the module | Update the skill? |
| :--- | :--- |
| New export, prop, or option that changes the recommended integration | **Yes** — add it to `references/api.md` and, if it changes the steps, to `SKILL.md`. |
| A prop removed or renamed, or a default changed (e.g. `tabletBreakpoint` moving to `<SplitView>` only) | **Yes** — an agent following the old text would write broken code. |
| A documented constraint now differs (peer ranges, required setup, "requires an anchor") | **Yes** — the Preflight and setup steps must match reality. |
| New optional feature nobody must use (a new customization knob) | **Optional** — add it if it answers a question agents ask often. |
| Refactor, internal rename, performance fix, bug fix with no API change | **No** — nothing the skill says became false. |

Two triggers that mean the skill is definitely stale:

- `index.ts` exports something not listed in `references/api.md`.
- A rule in `SKILL.md` names a prop, default, or constraint that no longer exists in `src/types.ts`.

When in doubt, check the rule you are about to write against the source rather than the docs: `docs/guide/getting-started.md` still claims `react 18+` while `package.json` requires `>=19.2.3`.
