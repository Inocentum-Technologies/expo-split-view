# Integration recipes

Route shapes and the non-obvious details of each. Full prop signatures live in `api.md` — the snippets here are the parts worth copying exactly.

## Routing shape A — Root group

The split view owns the entry URL; use when it is most of the app.

```text
app/
  _layout.tsx            SafeAreaProvider + <Slot />
  (home)/
    _layout.tsx          <SplitView>
    index.tsx            <SplitView.Placeholder>
    [id].tsx             detail
    subpage.tsx          sub-page
components/
  MasterList.tsx
```

```tsx
// app/_layout.tsx — SafeAreaProvider is required; <SplitView> renders SafeAreaView.
import { Slot } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <Slot />
    </SafeAreaProvider>
  );
}
```

```tsx
// app/(home)/_layout.tsx
export const unstable_settings = { anchor: 'index' };

export default function HomeLayout() {
  return (
    <SplitView
      masterList={<MasterList />}
      masterListWidth={340}
      safeAreaEdges={['left', 'right']}
      stackScreenOptions={{ animation: 'none', headerShadowVisible: false }}
    />
  );
}
```

The layout, placeholder, master list, and detail files are in `SKILL.md` step 3. Two additions worth noting:

- `animation: 'none'` makes the right pane read as a pane instead of a pushed screen.
- A sub-page opened from a **dynamic** detail must set `fallbackRoute` explicitly — the URL fallback infers the group root, not the item:

```tsx
// app/(home)/subpage.tsx
<SplitView.Detail backOptions={{ title: 'More info', fallbackRoute: `/(home)/${id}` }}>
```

## Routing shape B — Nested in an outer stack

The split view is entered from another screen and owns its own headers, so the outer stack hides them for that route.

```text
app/
  index.tsx                      dashboard
  employees/
    _layout.tsx                  <SplitView>
    index.tsx                    <SplitView.Placeholder>
    [id].tsx                     <SplitView.Detail>
    leave.tsx                    sub-page
```

```tsx
// app/_layout.tsx — the split view renders the headers for this section.
<Stack.Screen name="employees" options={{ headerShown: false }} />
```

```tsx
// app/employees/_layout.tsx
const insets = useSafeAreaInsets();

<SplitView
  masterList={<EmployeeList />}
  safeAreaEdges={[]}                    // the outer stack handles insets
  masterStyle={{ paddingLeft: insets.left }}
  leftHeader
  leftHeaderTitle="Employees"
  fallbackRoute="/"                     // reload / direct URL target
  resizable
  onMasterListResizeEnd={saveWidth}
/>
```

`safeAreaEdges={[]}` plus `masterStyle={{ paddingLeft: insets.left }}` is the pattern when a parent already handles insets. Do **not** also add `'top'`.

Set `fallbackRoute` explicitly here. In a nested group the inferred parent is the URL's parent, which is often not the screen the user came from.

## Detail screen whose root is not a `View`

`<SplitView.Detail>` renders a `View`, so it cannot be the root of a `ScrollView`/`FlatList`. Call the hook and spread `panHandlers` on the real root instead — otherwise the phone edge-swipe is lost:

```tsx
const { panHandlers } = useDetailScreenBack({ title: 'Employee', fallbackRoute: '/employees' });

<ScrollView {...panHandlers}>{/* ... */}</ScrollView>;
```

## Routing shape C — One tab among others

```tsx
<Stack.Screen name="items" options={{ title: 'Items', headerShown: false }} />
```

The route folder under the tab is laid out exactly like shape A. `headerShown: false` on the tab screen matters — otherwise the tab navigator's header stacks above the split view's own headers.

## Master list active-row highlight

Selection must come from the URL, because the pane uses `replace` and history does not tell you which item is open. `useGlobalSearchParams` keeps the row highlighted while a sub-page is open.

```tsx
const { navigate, isTablet } = useSplitView();
const pathname = usePathname();
const params = useGlobalSearchParams<{ id?: string }>();

// Paths that mean "nothing selected". Shape A: '/', '/(home)', '/(home)/index'.
const INDEX_ROUTES = new Set(['/', '/items', '/items/index']);
const activeId = INDEX_ROUTES.has(pathname) ? undefined : params.id;

<Text style={{ fontWeight: isTablet && activeId === item.id ? '700' : '400' }}>
```

## Resizable pane with persistence

```tsx
const KEY = 'items.sidebarWidth';
const DEFAULT_WIDTH = 320;

const [width, setWidth] = useState(DEFAULT_WIDTH);

useEffect(() => {
  AsyncStorage.getItem(KEY).then((saved) => saved && setWidth(Number(saved)));
}, []);

<SplitView
  resizable
  masterListWidth={width}
  masterListDefaultWidth={DEFAULT_WIDTH}
  onMasterListResizeEnd={(w) => AsyncStorage.setItem(KEY, String(w))}
/>
```

Restoring works because a changed `masterListWidth` is adopted **without** firing resize callbacks. Persist from `onMasterListResizeEnd` only — `onMasterListResize` fires continuously while dragging.

## Custom resize handle

```tsx
resizeHandle={({ isResizing }) => <MyGrip active={isResizing} />}
```

The handle content is visual only and never receives touches. Use `resizeHandleStyle` to style the hit target — `{ backgroundColor: '#0001' }` while designing.

## Custom left header

Two placements, same outer-navigator semantics (never pops right-pane screens):

```tsx
// Header outside the master list:
leftHeader={({ canGoBack, goBack }) => <MyHeader canGoBack={canGoBack} onBack={goBack} />}

// Header inside the master list:
const { canGoBack, goBack } = useCustomLeftHeader();
```

`useCustomLeftHeader()` resolves wherever a `<SplitView>` renders the master list — the left pane on tablets and `SplitView.Placeholder` on phones. Outside a `<SplitView>` it returns `{ canGoBack: false, goBack: () => {} }`.

## Custom back icon

The two signatures differ — this is the easiest thing to get wrong:

```tsx
// On <SplitView>: no arguments.
renderBackIcon={() => <MyChevron />}

// On useDetailScreenBack: receives { color }.
const renderBackIcon = useCallback(({ color }) => <MyChevron color={color} />, []);
```

Both must be memoized (module scope or `useCallback`); a new identity re-applies header options every render.

## Actions that should not navigate

`onFallback` replaces the fallback navigation, for a modal or sheet that should close instead:

```tsx
useDetailScreenBack({ onFallback: () => sheet.current?.close() });
```

Inline functions are safe here — the latest is always called.

## Known-absent features

Do not invent these — they are not in the API:

- No `onItemPress`/selected-item prop on `<SplitView>`; selection is URL-driven.
- No imperative ref/handle on `<SplitView>`.
- No per-pane navigator or second stack inside the left pane.
- No `tabletBreakpoint` prop on `SplitView.Placeholder` or any hook.
- No standalone `react-navigation` support.
