# React Frontend Best Practices (Production-Ready Guidance)

## Executive Summary

This document compiles comprehensive, production-grade best practices for frontend development with React and TypeScript. It covers project structure, component design, state management, custom hooks, API/service layers, data fetching, performance optimizations, routing, styling, forms/validation, testing, accessibility, security, CI/CD, observability, code quality, and maintainability.

---

## 1. Project Architecture & Folder Structure

### Feature-based Modules

Organize code by features/domains rather than by technical type. Each feature folder contains all UI components, hooks, services, types, and tests:

```
src/
  features/
    posts/
      ui/         PostList.tsx, PostItem.tsx, index.ts
      data/       get-posts.ts, post-api.ts, posts.types.ts
      shared/     types.ts, utils.ts
      index.ts    (re-exports as public API)
    auth/
      ui/, data/, shared/, index.ts
  components/     (shared UI components across features)
  hooks/          (app-wide hooks)
  styles/         (global CSS or themes)
  utils/          (global utilities)
```

### Modularity & Encapsulation

- Each layer has an `index.ts` (barrel) exporting its public API
- Implementation details (styles, tests) are not re-exported
- Only the feature's `index.ts` re-exports what's needed

### Hierarchy Rules

- A component folder should import only from its own children or from the shared layer — never horizontally or upward
- Shared or cross-feature utilities go into `/shared`

### Naming Conventions

- Use lowercase or kebab-case for file names
- Be consistent across the project
- Split components into their own file/folder when reusable

### Avoid Anti-Patterns

- **Single Flat src**: Don't put dozens of unrelated files directly in `src/`
- **Mixed Concerns**: Avoid generic `components/`, `containers/`, `api/`, `hooks/` folders with no clear ownership
- **Barrel Overuse**: Only export public interface, not internal styles or tests

---

## 2. Component Design Principles

### Functional Components & Hooks

- Use functional components exclusively; class components are legacy
- Leverage React Hooks (`useState`, `useEffect`, etc.) for state and lifecycle

### Single Responsibility

- Each component should do one thing well
- Split big components into smaller child components or hooks
- Separate data-fetching into custom hooks so components only render UI

### Composition Over Inheritance

- Use composition and props instead of subclassing
- Build reusable generic components that accept `children` or props to customize

### Hooks Rules

- Only call Hooks at the top level (not inside loops/conditions)
- Only call from React components or other hooks
- Name custom hooks with the `use` prefix

### Avoid Anti-Patterns

- Don't mutate props or state directly
- Don't place non-React logic in render (avoid side-effects in JSX return)
- Avoid inline functions/objects as props when passing to memoized child components

---

## 3. State Management

### Local/UI State

- Use `useState` or `useReducer` for component-local UI state
- Things like "is dropdown open" or "tooltip visible" belong in component state

### Shared/Global State

- Use React Context for theme, auth user, locale, etc. — but sparingly
- Context updates trigger re-renders of all consumers
- For complex global state, consider **Zustand** (lightweight, hook-based) or **Redux Toolkit**

### Server (Remote) State

- Use **TanStack Query (React Query)** or **SWR** for data fetched from servers
- They handle caching, background refetch, pagination, optimistic updates, retries, etc.
- Don't put server data in Redux or global state

### Guidelines

- Break state by concern: Context for UI state, stores for global app state, React Query for server state
- Always use stable, descriptive query keys (arrays) for each data query
- After a mutation, invalidate or update cached queries
- Use `useMutation`'s `onMutate` for optimistic updates, `onError` to rollback

### Library Comparison

| Library | Type | Use Case | Notes |
|---------|------|----------|-------|
| Context API | Built-in | Simple shared state (theme, auth) | No extra deps; can cause re-renders |
| Redux Toolkit | Global | Large apps, predictable state | Strong structure, great DevTools |
| Zustand | Global (Hook) | Medium apps, flexible state | Tiny, no boilerplate |
| React Query | Server data | REST/GraphQL data, caching | Not for UI state |
| SWR | Server data | Similar to React Query | Less config |

---

## 4. Custom Hooks Patterns

### When to Create

- Extract logic when multiple components share behavior
- When a component has complex side-effects/data logic
- Focus on a clear responsibility (e.g. `useFetchData`, `useAuth`, `useFormField`)

### Good Practices

- **Name clarity**: The name should describe its use-case (`useChatRoom`, `useIntersectionObserver`)
- **Separate concerns**: One hook per responsibility
- **Don't create broad "lifecycle" hooks** like `useMount` — they hide important dependencies
- **Top-Level Hooks**: Inside custom hooks, also follow React's rules
- **Avoid over-abstraction**: Don't make a hook if it's only used once (unless it cleans up logic)

### Testing

- Use `renderHook` from React Testing Library to test custom hooks
- Verify they correctly manage state and side effects

---

## 5. API / Service Layer Patterns

### Separate Service Layer

```typescript
// services/userService.ts
import axios from 'axios';
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });
api.interceptors.request.use(cfg => { /* add auth token */; return cfg; });
export const getUser = (id: string) => api.get(`/users/${id}`);
export const updateUser = (id: string, data: any) => api.put(`/users/${id}`, data);
```

### Best Practices

- Components should call hooks or services, not `fetch`/`axios` directly
- Always handle errors (`try/catch`, `.catch`)
- API endpoints and secrets should be in env vars and never committed
- Debounce input before calling API when needed (e.g. search)

---

## 6. Data Fetching Strategies

- **Caching**: Use React Query/SWR's caching with appropriate stale times
- **Pagination**: Use `useInfiniteQuery` or cursor-based approaches
- **Prefetching**: Preload data ahead of navigation (`queryClient.prefetchQuery`)
- **Optimistic Updates**: Update UI immediately, rollback on error
- **Parallel Queries**: Use `useQueries` to avoid waterfalls

---

## 7. Performance Optimizations

- **Measure First**: Use React DevTools Profiler before optimizing
- **React.memo**: Wrap pure functional components to skip renders when props don't change
- **useMemo/useCallback**: Memoize expensive calculations or stable callback references
- **Virtualization**: Use `react-window` or `react-virtualized` for large lists
- **Code Splitting**: Use `React.lazy` with `Suspense` for route-based splitting
- **Images**: Use optimized formats (webp), lazy-load, use CDNs
- **Bundle**: Ensure tree-shaking, prefer ESM builds, minimize third-party bundles
- **Avoid Inline Functions/Objects**: Extract or memoize to prevent child re-renders

---

## 8. Routing

- Use React Router v6 with nested routes and layouts
- Keep route definitions in one place
- Implement `ProtectedRoute` component for auth checks
- Always include a catch-all 404 route
- Synchronize filters/pagination with URL for shareable links
- Use `<Link>` or `useNavigate` — avoid full page reloads

---

## 9. Styling Approaches

### For This Project (Tailwind CSS)

- Use semantic design tokens from `index.css` and `tailwind.config.ts`
- Never use raw color values in components — always use themed tokens
- All colors must be HSL format
- Use CSS variables or theme system for repeated values

### General Practices

- Prefer scoped/module styles to avoid global conflicts
- Avoid inline styles in JSX
- Don't overuse `!important`
- Define central tokens (colors, spacing, fonts) in a theme

---

## 10. Forms & Validation

### React Hook Form + Zod (Project Standard)

```typescript
const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});
const { register, handleSubmit, formState } = useForm({
  resolver: zodResolver(schema)
});
```

### Best Practices

- Use uncontrolled inputs (RHF default) for performance
- All form inputs must have labels (`<label htmlFor>` or `aria-label`)
- Handle async validation and submission status (loading, errors)
- Disable submit button when invalid/loading
- Reset form after success if appropriate

---

## 11. Testing Strategy

| Level | Tools | Use |
|-------|-------|-----|
| Unit | Jest, Vitest | Functions, hooks, utilities |
| Component | RTL + Jest/Vitest | Rendering UI, user interactions |
| Integration | RTL + user-event | Multi-component/context flows |
| E2E | Cypress, Playwright | Full app flows in real browser |

### Best Practices

- Test behaviors, not implementation details
- Don't use `container.querySelector` — use RTL queries (by text, label, role)
- Include routing and context providers in integration tests
- Aim for meaningful coverage over 100% coverage

---

## 12. Accessibility (a11y)

- **Semantic HTML**: Use `<button>`, `<a>`, `<header>`, `<main>`, `<nav>` — gives accessibility for free
- **ARIA**: Use only when semantic HTML cannot convey meaning
- **Color Contrast**: Follow WCAG (4.5:1 for normal text)
- **Keyboard Navigation**: All functionality must work via keyboard (Tab/Enter)
- **Focus Management**: Visible focus styles, manage focus for modals
- **Skip Links**: Provide landmarks (`<main>`, `<nav>`) for navigation
- **Testing**: Use `eslint-plugin-jsx-a11y` and axe-core

---

## 13. Security

- **XSS**: Never use `dangerouslySetInnerHTML` without sanitizing (use DOMPurify)
- **CSRF**: Use CSRF tokens or SameSite cookies for cookie-based auth
- **Injection**: Never use `eval()` or `new Function()` with user input
- **HTTPS**: Always serve over HTTPS in production
- **Sensitive Data**: Don't store secrets in frontend code; prefer HTTP-only cookies for tokens
- **Dependencies**: Keep packages updated; use `npm audit`
- **CSP**: Set Content-Security-Policy headers

---

## 14. CI/CD and Deployment

- Automated pipeline: lint, tests, build on each commit/PR
- Production bundle: minified, tree-shaken, code-split
- Serve static assets via CDN with hashed filenames and cache headers
- Manage env vars per environment
- Integrate error tracking (Sentry) in production
- Have a rollback plan

---

## 15. Observability & Monitoring

- **Error Tracking**: Sentry or similar for real-time error tracking
- **Logging**: LogRocket or custom logging for session replay
- **Performance**: Track Core Web Vitals, API response times
- **Analytics**: Track page views and user actions
- **Alerts**: Set alerts on error rates or latency

---

## 16. Code Quality & Developer Experience

- **Linting**: ESLint with React and TypeScript plugins
- **Formatting**: Prettier for consistent style
- **TypeScript**: Strict mode (`noImplicitAny`, `strictNullChecks`)
- **Git Hooks**: Husky for pre-commit lint/fix
- **Documentation**: Storybook for UI components, README for setup
- **Mocking**: MSW (Mock Service Worker) for offline development

---

## 17. Maintainability Principles

- **DRY**: Abstract repeated logic into hooks/utilities
- **KISS**: Keep components and functions simple
- **SOLID**: Small functions, clear naming, single-purpose modules
- **Immutable Data**: Treat state as immutable; use spread for updates
- **Types**: Define interfaces for props and API responses
- **Constants**: Avoid magic numbers/strings; use named constants

---

## 18. Examples and Anti-Patterns

### Do ✅

- Use stable, unique keys in lists (`item.id`, not array index)
- Use `useEffect` cleanup for timers and subscriptions
- Handle loading/error states for all async operations

### Don't ❌

- **Prop-Drilling**: Don't pass state through many levels — use Context or store
- **Inline Styles**: Avoid repeated inline styles — use classes or tokens
- **Missing Dependencies**: Always list state/props in `useEffect` deps
- **Index as Key**: Don't use array index as key in dynamic lists

---

## 19. Production-Readiness Checklist

- [ ] Code: Clean and linted (ESLint/Prettier)
- [ ] Types: TypeScript strict mode; no `any` or `@ts-ignore` without documentation
- [ ] Tests: Comprehensive tests (unit, component, integration) passing
- [ ] CI/CD: Automated pipeline for build, tests, linters
- [ ] Performance: Optimized bundle; acceptable Lighthouse scores
- [ ] Security: HTTPS; secure token storage; CSP; clean dependency audit
- [ ] Accessibility: Semantic HTML; labels; ARIA; keyboard navigation; contrast
- [ ] Monitoring: Error tracking integrated; analytics installed
- [ ] Documentation: README updated; code comments where non-obvious
- [ ] Styling: Consistent theming/tokens; no global CSS leaks
- [ ] Routing: All routes functional; 404 present; protected routes enforced
- [ ] Deployment: Env vars configured; CDN caching; rollback plan
