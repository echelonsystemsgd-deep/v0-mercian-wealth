# Mobile Ergonomics & Viewport UX Audit Manual

With 60% to 80% of consumer traffic arriving from mobile devices (iOS Safari, Android Chrome, and in-app webviews from WhatsApp, Instagram, and Facebook), mobile ergonomics determine commercial success.

---

## 1. The Mobile Viewport Rules

### 1. Viewport Meta Configuration
```html
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
```
> **Accessibility Critical**: Never include `user-scalable=no` or `maximum-scale=1.0`. Disabling pinch-to-zoom directly violates WCAG 1.4.4 (Resize Text) and blocks visually impaired users.

### 2. Elimination of iOS Safari Auto-Zoom
iOS Safari automatically zooms into the webpage whenever a user taps an `<input>`, `<select>`, or `<textarea>` whose CSS `font-size` is smaller than **16px**:
- **Defect**: This auto-zoom disorients the user, clips modal borders, and causes input fields to shift off-screen.
- **Remediation**: All form controls must enforce at least `font-size: 16px` on mobile viewports (`text-base sm:text-sm` in Tailwind CSS).

### 3. Dynamic Viewport Units (`dvh` vs `vh`)
Mobile address bars expand and collapse as users scroll:
- Traditional `100vh` uses the *maximum* possible height, causing bottom action buttons and sticky footers to be hidden underneath the browser address bar.
- Modern CSS should declare:
  ```css
  .modal-container {
    max-height: 90dvh; /* Dynamic Viewport Height */
  }
  ```

---

## 2. Touch Target Ergonomics & The "Thumb Zone"

### 1. The 48x48px Minimum Touch Target Rule
Human fingertips average 10–14mm in width.
- Primary interactive elements (buttons, links, form inputs, modal close buttons, accordion headers) must have a tap area of at least **48x48 CSS pixels**.
- Adjacent touch targets must maintain at least 8px of separation to eliminate mis-clicks.

### 2. Mobile Thumb-Zone Mapping
```
┌─────────────────────────────────┐
│        HARD TO REACH            │  <-- Secondary info, non-critical links
├─────────────────────────────────┤
│                                 │
│        NATURAL REACH            │  <-- Content reading, image carousels
│                                 │
├─────────────────────────────────┤
│        EASIEST TO REACH         │  <-- Primary CTA, Sticky "Buy Now" button,
│          (THUMB ZONE)           │      Filter toggles, Tab bars
└─────────────────────────────────┘
```
- Place high-intent actions (Checkout, Add to Cart, WhatsApp Chat, Pricing Selectors) within the bottom 40% of the screen.
- Implement sticky bottom action bars (`StickyFooterBar.tsx`) on mobile product and pricing pages.

### 3. Safe Area Insets (iPhone Home Indicator)
Sticky bottom bars must account for modern iPhone gesture bars:
```css
.sticky-footer {
  padding-bottom: max(16px, env(safe-area-inset-bottom));
}
```

---

## 3. Horizontal Overflow ("Side-Scroll") Auditing

A page that allows accidental horizontal scrolling creates severe friction.

### Diagnostic Command (Chrome DevTools Console):
Run this snippet to find every element causing horizontal overflow:
```javascript
document.querySelectorAll('*').forEach(el => {
  if (el.offsetWidth > document.documentElement.offsetWidth) {
    console.warn('Overflowing Element:', el, el.offsetWidth, document.documentElement.offsetWidth);
  }
});
```

### Common Root Causes:
1. Hardcoded widths (e.g. `width: 480px` rendered on a 375px iPhone screen). Always use `max-width: 100%` or responsive utility classes.
2. Unconstrained tables, preformatted code blocks, or wide flex containers without `flex-wrap: wrap`.
3. Negative margins in grid systems (e.g. `-mx-4`) not counterbalanced by parent container padding.
4. Images missing `max-width: 100%; height: auto`.

---

## 4. Real-Device iOS Safari, PWA & Native-App Ergonomics (v3.0.0)

Verified from real iPhone (`390×844` Safari, WhatsApp in-app webview, and Home Screen PWA) audits across *Bhullar Coach*, *Niraj Jewellers*, *Amaan Jewellers*, *UK Accountancy OS*, and *VEYRA 3D*:

1. **iOS Carousel Zoom-Out Leak (`overflow-x: clip`):**
   - Horizontal carousels extending beyond `100vw` cause iOS Safari/PWA to zoom out the entire page with black sidebars during vertical scrolling.
   - Fix: apply `overflow-x: clip` (preferred over `hidden` so `position: sticky` keeps working) on `html, body` and every carousel wrapper.
2. **Floating Bottom Nav Safe-Area Clearance:**
   - Every scrollable mobile screen with a floating pill nav or sticky bottom dock (`Call / WhatsApp / Directions`) MUST reserve bottom clearance:
     ```css
     padding-bottom: calc(104px + env(safe-area-inset-bottom));
     ```
   - Without it, bottom cards (`Pending signups`) and primary CTAs (`Send to client`) get visually clipped behind the dock.
3. **Pinned Chat & Modal Headers (`100dvh` Flex Shell):**
   - Full-screen mobile chat or editor views must use `h-[100dvh] flex flex-col overflow-hidden` with `shrink-0` header, `flex-1 overflow-y-auto` body, and `shrink-0` composer so iOS browser chrome and virtual keyboards never scroll the header off-screen.
4. **Preventing Single-Row Header Crushing (`Clie...`):**
   - Never pack a page `<h1>` and 3–4 action buttons into one flex row on `390px`. Put `<h1>` + primary `+` button on Row 1, and `Pending / Search / Filter` pills on Row 2.
5. **Native Mobile Gesture Standards (Replacing Multi-Tap Drill-Downs):**
   - **Drag-and-Drop vs Touch Scroll:** Never use desktop HTML5 drag-and-drop on mobile; use an explicit `Reorder` mode with a distinct `"Save order"` exit button (never render two identical `Done` buttons simultaneously).
   - **Day/Meal/Tab Switching:** Support horizontal swipe + sticky pill tabs inside editors so users don't have to back out to switch items.
   - **Bottom Sheets & Toasts:** Support drag-down-to-dismiss on sheets (unmounting closed sheets from the DOM/a11y tree), lock background `body` scroll behind open sheets/modals, and anchor toasts above the bottom bar (`bottom: 92px`) so they never cover top header buttons (`Copy`) or open sheets.
6. **Range Sliders & Micro-Controls Touch Wrappers:**
   - Raw `<input type="range">` (`6px` height), carousel dots (`8px`), and colour/alloy dots (`10px`) fail mobile ergonomics. Wrap every micro-control in an explicit `min-h-[44px] min-w-[44px]` hit target.
