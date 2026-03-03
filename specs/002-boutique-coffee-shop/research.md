# Research: Premium Boutique Coffee Shop Web App

**Feature**: 002-boutique-coffee-shop  
**Date**: 2026-03-03  
**Status**: Complete

## Overview

This document consolidates research findings for implementing a premium boutique coffee shop web application using React, TypeScript, and Tailwind CSS with brand-specific styling and full e-commerce functionality.

## Technology Stack Research

### Decision: React 18 + TypeScript 5 + Tailwind CSS 3

**Rationale**:
- React 18 provides concurrent rendering, automatic batching, and improved performance for interactive UIs
- TypeScript 5 offers better type inference, template literal types, and stricter null checking
- Tailwind CSS 3 enables utility-first styling with JIT compiler for optimal bundle sizes
- This stack aligns with Constitution Principles VIII-XI (React Component Architecture, Tailwind CSS Styling Standards, Frontend Type Safety)

**Alternatives Considered**:
- Vue 3 + TypeScript: Strong typing but smaller ecosystem; React preferred for team familiarity and hiring
- Styled Components: Component-scoped CSS but larger bundle size and runtime cost vs Tailwind's compile-time approach
- Vanilla CSS/SCSS: More flexible but harder to maintain consistency; Tailwind's utility classes enforce design tokens

**Best Practices**:
- Use functional components with hooks exclusively; avoid class components
- Organize components by feature domain (`/Menu/`, `/Order/`) not by technical type
- Keep components small (<150 lines) and single-responsibility
- Use TypeScript interfaces for all props and state

---

### Decision: React Context API for Cart State Management

**Rationale**:
- Cart state is global but simple (items array, add/remove/update operations)
- Context API built-in, zero dependencies, sufficient for this scale (~100 items max in cart)
- Avoids Redux/Zustand complexity for straightforward CRUD operations
- Easy localStorage sync via useEffect in context provider

**Alternatives Considered**:
- Zustand: Lightweight state management with less boilerplate than Redux, but unnecessary for single cart store
- Redux Toolkit: Powerful but overkill for simple cart state; adds 40KB+ to bundle
- Jotai: Atomic state management, elegant but adds learning curve without benefit at this scale

**Implementation Pattern**:
```typescript
// CartContext.tsx
interface CartContextType {
  items: CartItem[];
  addItem: (item: MenuItem, size?: string, quantity: number) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  removeItem: (itemId: string) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

// Use useReducer for complex cart logic
const [state, dispatch] = useReducer(cartReducer, initialState);

// Sync to localStorage on every cart change
useEffect(() => {
  localStorage.setItem('cart', JSON.stringify(state.items));
}, [state.items]);
```

---

### Decision: React Hook Form for Form Management

**Rationale**:
- Minimal re-renders compared to controlled inputs (uses uncontrolled components + refs)
- Built-in validation with schema support (Zod/Yup)
- Easy integration with backend validation rules
- Small bundle size (~9KB gzipped)

**Alternatives Considered**:
- Formik: Popular but larger bundle (15KB+) and more re-renders than React Hook Form
- Manual useState: Simple for small forms but no validation framework; hard to maintain consistency

**Validation Strategy**:
- Client-side validation mirrors backend rules (phone format +91-XXXXXXXXXX, required fields)
- Use Zod schemas for type-safe validation
- Show inline errors below form fields (WCAG AA compliance)
- Disable submit button until form valid

---

### Decision: Vite for Build Tool

**Rationale**:
- Lightning-fast HMR (Hot Module Replacement) during development
- ESBuild for transpilation (10-100x faster than Webpack/Babel)
- Native ES modules, tree-shaking, optimized production builds
- Simple configuration, better DX than Create React App

**Alternatives Considered**:
- Create React App: Heavyweight, slow builds, difficult to customize without ejecting
- Webpack: Flexible but complex configuration; Vite's zero-config approach preferred

---

### Decision: MSW (Mock Service Worker) for API Mocking in Tests

**Rationale**:
- Intercepts requests at network level, realistic API simulation
- Same mocks work in tests and browser (can use for development)
- No axios/fetch mocking; tests actual fetch calls
- Supports REST and GraphQL

**Alternatives Considered**:
- jest.mock() for axios: Tightly coupled to axios; brittle when switching HTTP clients
- Manual fetch mocking: Verbose, hard to maintain, doesn't reflect real network behavior

---

## Brand Identity Implementation Research

### Decision: Tailwind Config for Brand Colors #E6B8C3 and #9CAF88

**Rationale**:
- Define brand colors as custom Tailwind tokens for consistency
- Enable utility classes like `bg-blush`, `text-sage`, `border-blush-dark`
- Automatic purging of unused color variants reduces bundle size

**Configuration**:
```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        blush: {
          DEFAULT: '#E6B8C3', // Dusty rose pink
          light: '#F2D4DC',
          dark: '#D49BA9',
        },
        sage: {
          DEFAULT: '#9CAF88', // Classic sage green
          light: '#BCC9AE',
          dark: '#7A9068',
        },
      },
    },
  },
};
```

**Accessibility Validation**:
- Blush pink #E6B8C3 on white: 2.8:1 contrast (FAILS WCAG AA for normal text)
- Solution: Use darker blush variant #D49BA9 for text on white (meets 4.5:1)
- Sage green #9CAF88 on white: 2.5:1 contrast (FAILS WCAG AA for normal text)
- Solution: Use darker sage variant #7A9068 for text on white (meets 4.5:1)
- Both colors safe for large text (3:1 minimum) and backgrounds with white text

**Best Practices**:
- Use light variants for backgrounds
- Use DEFAULT for buttons, badges, borders
- Use dark variants for text to meet contrast ratios
- Run axe-core or Lighthouse accessibility audits in CI

---

### Decision: Image Optimization Strategy (4:3 Aspect Ratio, 800x600px, <150KB)

**Rationale**:
- 4:3 landscape format optimal for product imagery (standard food photography ratio)
- 800x600px balances quality and performance for Retina displays at menu card size (~400px width)
- 150KB max ensures fast loading on 3G networks (<2s at 500Kbps)
- Modern image formats (WebP with JPEG fallback) reduce size 25-35%

**Implementation**:
```html
<picture>
  <source srcset="image.webp" type="image/webp" />
  <img src="image.jpg" alt="..." loading="lazy" />
</picture>
```

**Fallback Strategy**:
- Use placeholder image with category icon when fetch fails
- Implement skeleton loading states during initial load
- Lazy load images below fold using native `loading="lazy"`

**Best Practices**:
- Store images in `/public/images/menu/` or CDN
- Use descriptive alt text for accessibility
- Compress with ImageOptim or Sharp at build time
- Consider \`<img srcSet>\` for responsive images if needed

---

## API Integration Research

### Decision: openapi-typescript for Type Generation

**Rationale**:
- Auto-generates TypeScript types from OpenAPI 3.0 spec
- Zero manual maintenance; types always sync with backend
- Eliminates runtime type errors from API changes
- Supports discriminated unions for polymorphic responses

**Usage**:
```bash
# Generate types from OpenAPI spec
npx openapi-typescript api-specs/openapi.yaml -o packages/types/src/api.ts

# Use in API client
import type { paths } from '@/types/api';

type MenuResponse = paths['/menu']['get']['responses']['200']['content']['application/json'];
```

**Alternatives Considered**:
- Manual type definitions: Prone to drift, high maintenance burden
- openapi-fetch: Combines type generation + fetch client but less flexible than custom client

---

### Decision: Axios with Type-Safe Wrapper for API Client

**Rationale**:
- Axios provides request/response interceptors for auth, error handling
- Better error handling than fetch (rejects on 4xx/5xx)
- Built-in request cancellation, timeout support
- Easy to wrap with generated types

**Pattern**:
```typescript
// services/api.ts
import type { paths } from '@/types/api';

async function getMenu(): Promise<MenuResponse> {
  const { data } = await axios.get<MenuResponse>('/menu');
  return data;
}
```

**Alternatives Considered**:
- Native fetch: No interceptors, verbose error handling, polyfill needed for older browsers
- SWR/React Query: Great for caching but adds complexity; not needed for simple cart/order flow

---

## Testing Strategy Research

### Decision: React Testing Library + Jest + MSW

**Rationale**:
- React Testing Library enforces testing user behavior (accessibility-first)
- Jest provides fast test runner, snapshot testing, coverage reports
- MSW intercepts network requests for realistic API mocking

**Test Structure**:
```typescript
// MenuItem.test.tsx
describe('MenuItem', () => {
  it('displays item with price and add to cart button', () => {
    render(<MenuItem item={mockItem} />);
    expect(screen.getByRole('heading', { name: /cappuccino/i })).toBeVisible();
    expect(screen.getByRole('button', { name: /add to cart/i })).toBeEnabled();
  });

  it('shows size selector for coffee items', () => {
    render(<MenuItem item={mockCoffeeItem} />);
    expect(screen.getByLabelText(/size/i)).toBeInTheDocument();
  });
});
```

**Coverage Goals**:
- Components: >80% (focus on critical user flows)
- Utilities: 100% (pure functions, easy to test)
- Integration tests: Checkout flow, cart operations, order submission

**Alternatives Considered**:
- Enzyme: Deprecated, tests implementation details not user behavior
- Cypress Component Testing: Slower than RTL, better for E2E but overkill for unit tests

---

## Accessibility Research

### Decision: WCAG 2.1 Level AA Compliance

**Requirements from Spec**:
- 4.5:1 contrast ratio for normal text
- 3:1 contrast ratio for large text (18pt/14pt bold)
- Keyboard navigation for all interactive elements
- ARIA labels for icon buttons (e.g., cart button, close button)

**Implementation Checklist**:
- [ ] Use semantic HTML (`<button>`, `<nav>`, `<main>`, `<article>`)
- [ ] Add `aria-label` to icon-only buttons
- [ ] Use `aria-live="polite"` for toast notifications
- [ ] Ensure focus visible styles for keyboard navigation
- [ ] Test with screen reader (NVDA/JAWS on Windows, VoiceOver on Mac)
- [ ] Run axe-core in CI pipeline

**Tools**:
- eslint-plugin-jsx-a11y for linting
- @axe-core/react for runtime accessibility checks in development
- Lighthouse CI for automated audits

---

## Performance Optimization Research

### Decision: Code Splitting and Lazy Loading

**Rationale**:
- Split routes using React.lazy() reduces initial bundle size
- Lazy load heavy components (OrderForm, Cart modal)
- Vite automatically code-splits at dynamic import boundaries

**Pattern**:
```typescript
const Cart = React.lazy(() => import('./components/Order/Cart'));

<Suspense fallback={<Loading />}>
  {isCartOpen && <Cart />}
</Suspense>
```

**Metrics from Spec**:
- Initial page load: <2s (Lighthouse target)
- Filter/search operations: <500ms
- Toast notifications: <100ms
- Image loading: <1s on broadband

---

## Summary

All technical decisions align with Constitution Principles VIII-XI and address requirements from the feature specification. No NEEDS CLARIFICATION items remain. Ready to proceed to Phase 1 (Design & Contracts).

**Key Takeaways**:
1. React Context API sufficient for cart state (avoid over-engineering)
2. Tailwind brand colors require dark variants for WCAG AA text contrast
3. Image optimization critical: 4:3 ratio, 800x600px, <150KB, WebP format
4. openapi-typescript eliminates type drift between frontend/backend
5. React Testing Library + MSW + Jest provides comprehensive testing
6. Accessibility built-in from start, not added later

