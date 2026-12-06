---
name: vercel-react-best-practices
description: React and Next.js performance optimization guidelines from Vercel Engineering. This skill should be used when writing, reviewing, or refactoring React/Next.js code to ensure optimal performance patterns. Triggers on tasks involving React components, Next.js pages, data fetching, bundle optimization, or performance improvements.
license: MIT
metadata:
  author: vercel
  version: "1.0.0"
---

# Vercel React Best Practices

Performance optimization guide for React and Next.js applications from Vercel Engineering: 70 rules across 8 categories, ordered by impact.

## Ordered Decision & Counterexample Checklist

1. **Output format:** When asked for the single violated rule id, check each candidate against its trigger and counterexamples below in one concise pass, then output ONLY the exact bare rule id (plain text, no backticks, no prose).
2. **Counterexample gates for common lookalikes:**
   - **Before choosing `rerender-dependencies`:** Verify the code actually has `useEffect(..., [obj])` where `obj` is an object and the effect body only reads a primitive property like `obj.id`. NEVER choose `rerender-dependencies` if: (a) there is no `useEffect`, (b) `useEffect` calls `setState` from props/state (`rerender-derived-state-no-effect`), (c) `useCallback` updates state from `state` (`rerender-functional-setstate`), (d) `useMemo`/`useEffect` combines an expensive step and a cheap step with different deps (`rerender-split-combined-hooks`), or (e) `useEffect` lists a `useEffectEvent` function (`advanced-effect-event-deps`).
   - **`js-min-max-loop` vs `js-tosorted-immutable`:** If code sorts (via `.sort()` OR `.toSorted()`) and then indexes `[0]` or `[len - 1]` to get a single min/max/cheapest/latest item, choose `js-min-max-loop`. Choose `js-tosorted-immutable` ONLY when mutating `.sort()`/`.reverse()` is called on props/state and the sorted array itself is used.
   - **`bundle-analyzable-paths` vs `server-hoist-static-io`:** `server-hoist-static-io` ONLY applies to fixed, parameter-free assets (`./logo.png`, `./Inter.ttf`) loaded identically on every request that can move to module scope. If `readFile`/`import()` uses a function parameter or variable (`section`, `slug`, `pageName`) inside `path.join(process.cwd(), ...)` or `import(map[k])`, it cannot be hoisted to module load—it breaks static path tracing (`bundle-analyzable-paths`).
   - **`client-swr-dedup` vs `rerender-derived-state-no-effect`:** `fetch(...)` inside `useEffect` storing network JSON in `useState` is `client-swr-dedup`. Synchronous math/filtering/formatting from existing props/state inside `useEffect` + `setState` is `rerender-derived-state-no-effect`.

## Rule Categories by Priority

| Priority | Category | Impact | Prefix |
|----------|----------|--------|--------|
| 1 | Eliminating Waterfalls | CRITICAL | `async-` |
| 2 | Bundle Size Optimization | CRITICAL | `bundle-` |
| 3 | Server-Side Performance | HIGH | `server-` |
| 4 | Client-Side Data Fetching | MEDIUM-HIGH | `client-` |
| 5 | Re-render Optimization | MEDIUM | `rerender-` |
| 6 | Rendering Performance | MEDIUM | `rendering-` |
| 7 | JavaScript Performance | LOW-MEDIUM | `js-` |
| 8 | Advanced Patterns | LOW | `advanced-` |

## Complete 70-Rule Reference

### 1. Eliminating Waterfalls (`async-`)
- `async-cheap-condition-before-await` - Awaiting an async flag before checking a cheap sync condition in `if (flag && syncCheck)`.
- `async-defer-await` - `await` placed before an early-return guard (`if (dryRun)`, `if (!supported)`) or branch that never uses the awaited value; move `await` after the guard.
- `async-parallel` - Two or more independent `await` calls in sequence inside ONE function (`await a(); await b()`); use `Promise.all([a(), b()])`.
- `async-dependencies` - Partial-dependency async graph waiting on unrelated promises instead of `better-all` / promise chaining.
- `async-api-routes` - Starting independent promises late in API routes / Server Actions instead of starting early and awaiting late.
- `async-suspense-boundaries` - Async RSC `await`s slow data at top before returning static layout chrome (`Header`/`Sidebar`/`Footer`) that doesn't need it; stream slow data inside `<Suspense>`.

### 2. Bundle Size Optimization (`bundle-`)
- `bundle-barrel-imports` - Importing from barrel entry points (`lucide-react`, `@mui/material`, `@mui/icons-material`, `@tabler/icons-react`, `react-icons`, `@headlessui/react`, `@radix-ui/react-*`, `lodash`, `ramda`, `date-fns`, `rxjs`, `react-use`, or local `./components/index` re-export barrels) without direct subpath imports or `optimizePackageImports`.
- `bundle-analyzable-paths` - Dynamic `import(variableOrMapLookup)` OR server `path.join(process.cwd(), 'dir', dynamicParam)` with `fs.readFile` widening bundler/Next.js file tracing; use explicit literal path branches or `() => import('./literal')` maps.
- `bundle-dynamic-imports` - Top-level static `import` of a heavy UI widget (code/markdown editor, PDF viewer, chart, map, ~100KB+) rendered in UI instead of `next/dynamic`.
- `bundle-defer-third-party` - Top-level synchronous `import` of analytics, SpeedInsights, telemetry, session recorder, or error tracking in root layout or `_app` blocking hydration; defer with `next/dynamic(..., { ssr: false })`.
- `bundle-conditional` - Top-level static `import` of large JSON/schema/module only shown when user enables an opt-in checkbox, tab, or mode; dynamically `import()` only when enabled.
- `bundle-preload` - Heavy widget is ALREADY lazy-loaded via `next/dynamic` or `import()` on click (causing click-to-open delay), missing `void import(...)` preload on `onMouseEnter`/`onFocus`.

### 3. Server-Side Performance (`server-`)
- `server-auth-actions` - `"use server"` Server Action mutates/reads protected data without calling auth/session verification inside the action body itself.
- `server-cache-react` - Either (a) per-request server helper (auth/user/team DB fetch) called by multiple RSCs/layouts/generateMetadata without `React.cache()`, OR (b) calling a `React.cache()` function with a fresh inline object argument (`getTeam({ id })`), defeating `Object.is` cache hits.
- `server-cache-lru` - Cross-request repeated lookups without `LRUCache`.
- `server-dedup-props` - RSC passes BOTH a raw array/list AND a derived array (`.toSorted()`, `.filter()`, `.map()`) as separate props to a `'use client'` component, duplicating RSC wire serialization.
- `server-hoist-static-io` - Route handler/server function reads a fixed, parameter-free static file (`./fonts/Inter.ttf`, `./logo.png`) on every request instead of once at module top level.
- `server-no-shared-module-state` - RSC or SSR module writes request-scoped data (current user, tenant, locale) to a mutable module-level `let` variable, leaking state across concurrent requests.
- `server-serialization` - RSC passes a whole multi-field object (`user`, `invoice`, `order`, `post`) to a `'use client'` component that only reads 1–2 fields; pass only the needed primitive fields.
- `server-parallel-fetching` - Parent async RSC `await`s its fetch before returning `<ChildAsyncRSC />`, blocking the child component's fetch; split parent fetch into a sibling async RSC.
- `server-parallel-nested-fetching` - Two sequential `Promise.all` stages instead of per-item `.then()` chaining inside one `Promise.all`.
- `server-after-nonblocking` - Next.js Route Handler or Server Action `await`s audit logging, analytics, or notification email before returning the HTTP response/result; wrap in `after()` from `next/server`.

### 4. Client-Side Data Fetching (`client-`)
- `client-swr-dedup` - Client hook or component runs `fetch('/api/...')` inside `useEffect` + `useState` so multiple mounted consumers fire duplicate requests; use `useSWR`.
- `client-event-listeners` - Hook registers duplicate global `window`/`document` listeners per mounted instance instead of deduplicating.
- `client-passive-event-listeners` - Registering `touchstart`, `touchmove`, or `wheel` listeners without `{ passive: true }` when `preventDefault()` is not called.
- `client-localstorage-schema` - Storing unversioned keys or full raw objects in `localStorage` without a `:v1` version suffix, minimal fields, and `try/catch`.

### 5. Re-render Optimization (`rerender-`)
- `rerender-defer-reads` - Calling `useSearchParams()` at render top when search params are ONLY read inside an event callback (`onClick`); read `new URLSearchParams(window.location.search)` inside the callback instead.
- `rerender-memo` - Computing expensive `useMemo(...)` BEFORE an early return (`if (loading) return ...`, `if (!open) return null`); move into a `memo()` child component rendered after the early return.
- `rerender-memo-with-default-value` - `memo(function Comp({ items = [], onClick = () => {} }))` has an inline non-primitive default prop in parameters, breaking `memo` shallow equality when omitted; hoist default constant outside.
- `rerender-dependencies` - `useEffect` dependency array passes a whole object (`[user]`, `[channel]`) when the effect body only accesses a primitive field (`user.id`, `channel.id`).
- `rerender-derived-state` - Subscribing to continuous high-frequency values (window width, scroll Y) when JSX only needs a boolean threshold (`width < 768`, `scrollY > 300`); subscribe to the boolean instead.
- `rerender-derived-state-no-effect` - Keeping synchronous derived state in `useState` and updating it via `useEffect(() => setX(calc(props)), [props])`; compute directly during render.
- `rerender-functional-setstate` - `useCallback` or state updater uses `setCount(count + 1)` / `setList([...list, item])` referencing state in closure/deps instead of functional `setCount(c => c + 1)`.
- `rerender-lazy-state-init` - Calling an expensive initializer eagerly inside `useState(expensiveFn())` / `useState(JSON.parse(...))` instead of lazy `useState(() => ...)`.
- `rerender-simple-expression-in-memo` - Wrapping a cheap primitive boolean/number/string expression (`a || b`, `count === 0`, `a + b`) in `useMemo`.
- `rerender-split-combined-hooks` - One `useMemo` or `useEffect` combines an expensive computation (`[scores]`) with a cheap lookup (`[scores, highlightId]`), forcing the expensive work to rerun when `highlightId` changes; split into two `useMemo` hooks.
- `rerender-move-effect-to-event` - Click/submit handler sets a state flag (`setSubmitted(true)`) and `useEffect` watches that state to run a POST/mutation/toast; run the action directly inside the click/submit handler.
- `rerender-transitions` - Using `startTransition` for non-urgent updates.
- `rerender-use-deferred-value` - Controlled `<input>` synchronously filters/renders a heavy list on every keystroke; pass `useDeferredValue(query)` to the expensive filter/list.
- `rerender-use-ref-transient-values` - Storing high-frequency pointer/drag/scroll/interval values in `useState` causing re-renders on every tick instead of `useRef` + direct DOM/imperative reads.
- `rerender-no-inline-components` - Defining a child component (`const Item = () => ...` or `function Inner() {}`) inside another component's render body, remounting DOM and state every render.

### 6. Rendering Performance (`rendering-`)
- `rendering-animate-svg-wrapper` - Animating `<svg className="animate-spin">` directly instead of animating a wrapping `<div>`/`<span>`.
- `rendering-content-visibility` - Rendering a long list (hundreds/thousands of rows) without CSS `content-visibility: auto` and `contain-intrinsic-size`.
- `rendering-hoist-jsx` - Recreating constant prop-free JSX elements (empty-state SVG/illustration, static skeleton) inside a component instead of hoisting to a module-level constant.
- `rendering-svg-precision` - SVG `<path d="...">` coordinates with excessive decimal digits (`3.218734`) instead of 1–2 decimals.
- `rendering-hydration-no-flicker` - Client-stored visual state (theme, layout) read in `useEffect` (causing post-hydration flash) or bare SSR render (`localStorage` error) instead of a synchronous pre-hydration `<script>`.
- `rendering-hydration-suppress-warning` - SSR JSX renders client-dependent time/locale text (`new Date().toLocaleString()`) without `suppressHydrationWarning`.
- `rendering-activity` - Preserving hidden subtree state/DOM with `<Activity>`.
- `rendering-conditional-render` - JSX numeric short-circuit `{count && <Badge />}` or `{list.length && ...}` which renders `"0"`; use `{count > 0 ? ... : null}`.
- `rendering-usetransition-loading` - Manual `const [isLoading, setIsLoading] = useState(false)` around `await` instead of `useTransition()`.
- `rendering-resource-hints` - `react-dom` `preload`/`preconnect`/`prefetchDNS`.
- `rendering-script-defer-async` - Blocking `<script src="...">` without `defer` or `async`.

### 7. JavaScript Performance (`js-`)
- `js-batch-dom-css` - Interleaving style writes with layout reads (`offsetWidth`, `getBoundingClientRect`).
- `js-index-maps` - Repeated `arr.find(...)` inside loops instead of a `Map`.
- `js-cache-property-access` - Reading deep invariant property chains (`cfg.tier.rate`) inside a loop instead of hoisting to a local `const` before the loop.
- `js-cache-function-results` - Calling an expensive pure function (`slugify`, MD5/gravatar, parser) repeatedly in render for duplicate inputs without a module-level `Map` cache.
- `js-cache-storage` - Calling `localStorage.getItem` / `sessionStorage.getItem` / `document.cookie` repeatedly without caching in a `Map`/variable.
- `js-combine-iterations` - Multiple `.filter()`/`.map()`/`.reduce()` passes over the same array instead of one `for...of` loop.
- `js-length-check-first` - Sorting/iterating two arrays to check equality without checking `if (a.length !== b.length)` first.
- `js-early-exit` - Looping through the rest of an array after the result/error is already known instead of returning early.
- `js-hoist-regexp` - Constructing `new RegExp(...)` with a static pattern inside render/function body instead of hoisting to module scope.
- `js-min-max-loop` - Sorting an array (`.sort()` or `.toSorted()`) only to pick `[0]` or `[arr.length - 1]` (min/max/cheapest/newest); scan once with a loop instead.
- `js-set-map-lookups` - Repeated `array.includes(...)` inside `.filter()`/`.map()` instead of `new Set(array).has(...)`.
- `js-tosorted-immutable` - Calling mutating `.sort()` or `.reverse()` on a React prop or state array when rendering the sorted list; use `.toSorted()`.
- `js-flatmap-filter` - Chaining `.map(...).filter(Boolean)` instead of `.flatMap(...)`.
- `js-request-idle-callback` - Running non-critical client work (analytics, saving recent searches, prefetching) synchronously in an interaction handler instead of `requestIdleCallback`.

### 8. Advanced Patterns (`advanced-`)
- `advanced-effect-event-deps` - Putting the function returned by `useEffectEvent(...)` inside a `useEffect` dependency array.
- `advanced-event-handler-refs` - Storing event handlers in refs.
- `advanced-init-once` - Running app-wide one-time startup (`configureSdk`, `restoreSession`) inside `useEffect(..., [])` without a module-level `let didInit = false` guard.
- `advanced-use-latest` - Stable callback access via `useEffectEvent`/latest ref.
