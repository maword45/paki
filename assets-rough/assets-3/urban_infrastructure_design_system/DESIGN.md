---
name: Urban Infrastructure Design System
colors:
  surface: '#f7f9fb'
  surface-dim: '#d8dadc'
  surface-bright: '#f7f9fb'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f6'
  surface-container: '#eceef0'
  surface-container-high: '#e6e8ea'
  surface-container-highest: '#e0e3e5'
  on-surface: '#191c1e'
  on-surface-variant: '#45464d'
  inverse-surface: '#2d3133'
  inverse-on-surface: '#eff1f3'
  outline: '#76777d'
  outline-variant: '#c6c6cd'
  surface-tint: '#565e74'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#131b2e'
  on-primary-container: '#7c839b'
  inverse-primary: '#bec6e0'
  secondary: '#006c49'
  on-secondary: '#ffffff'
  secondary-container: '#6cf8bb'
  on-secondary-container: '#00714d'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#2a1700'
  on-tertiary-container: '#b87500'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dae2fd'
  primary-fixed-dim: '#bec6e0'
  on-primary-fixed: '#131b2e'
  on-primary-fixed-variant: '#3f465c'
  secondary-fixed: '#6ffbbe'
  secondary-fixed-dim: '#4edea3'
  on-secondary-fixed: '#002113'
  on-secondary-fixed-variant: '#005236'
  tertiary-fixed: '#ffddb8'
  tertiary-fixed-dim: '#ffb95f'
  on-tertiary-fixed: '#2a1700'
  on-tertiary-fixed-variant: '#653e00'
  background: '#f7f9fb'
  on-background: '#191c1e'
  surface-variant: '#e0e3e5'
typography:
  headline-xl:
    fontFamily: Hanken Grotesk
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Hanken Grotesk
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Hanken Grotesk
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Hanken Grotesk
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-caps:
    fontFamily: Geist
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  mono-data:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 4px
  container-margin: 24px
  gutter: 16px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 32px
  section-gap: 64px
---

## Brand & Style

The design system is engineered for a high-performance mobility platform that bridges digital reservation with physical urban infrastructure. The aesthetic is **Corporate Modern with a Minimalist architectural edge**, prioritizing utility, reliability, and precision.

The UI communicates "Infrastructure-grade" quality through generous whitespace, high-contrast typography, and a rejection of decorative elements. It avoids the playfulness of typical consumer apps in favor of a "Stripe-meets-Citymapper" technical sophistication. The emotional response is one of absolute certainty—users must feel that their reserved spot exists, is secured, and is easily navigable.

Key visual principles:

- **Flat Geometry:** No gradients, shadows are replaced by tonal layering.
- **Data-Forward:** Information density is managed through clear typographic hierarchy.
- **Movement-Oriented:** Navigation and status indicators are prioritized.

## Colors

The palette is rooted in the "Deep Navy" of authority and the "Emerald" of positive action.

- **Primary (Deep Navy #0F172A):** Used for structural elements, headers, and primary actions to evoke trust and stability.
- **Secondary (Emerald Green #10B981):** Reserved exclusively for "Available" states, successful reservations, and active movement.
- **Accent (Amber #F59E0B):** Used for "Reserved" statuses, expiring sessions, and cautionary alerts.
- **Surface (White #FFFFFF / Light Gray #F8FAFC):** Creates a clean, high-contrast canvas that ensures legibility in outdoor, high-glare environments.
- **System States:** Error (#EF4444) and Info (#3B82F6) follow standard utility patterns.

## Typography

The typography system uses a tiered approach to balance brand character with technical utility.

- **Headlines (Hanken Grotesk):** Provides a contemporary, geometric look reminiscent of modern transit signage. It is confident and architectural.
- **Body (Inter):** A utilitarian workhorse chosen for maximum legibility in data-dense layouts and lists.
- **Labels & Data (Geist):** A technical, mono-spaced leaning font used for license plate numbers, bay IDs, pricing, and timestamps to emphasize the "SaaS/Infrastructure" nature of the product.

All headings use tighter letter spacing for a premium, "locked-in" feel. Labels use uppercase styling with increased tracking to differentiate functional metadata from narrative content.

## Layout & Spacing

The layout follows a **Rigid Fluid Grid** philosophy. Content is anchored to a 4px baseline grid to ensure mathematical precision in all component sizing.

- **Desktop:** 12-column grid with 24px gutters. Content is typically centered in a 1280px max-width container.
- **Mobile:** Single column with 24px side margins. Key actions (like "Book Now") are pinned to the bottom of the viewport using a "Safe Zone" container.
- **Rhythm:** Use "Stack" spacing (Vertical) to group related information. For example, a bay number and its status should have `stack-sm`, while the card itself has `stack-md` padding.

## Elevation & Depth

This design system avoids traditional shadows to maintain its "Flat/Urban" aesthetic. Depth is communicated through **Tonal Layering and Low-Contrast Outlines**.

- **Surface Tiers:**
  - `Level 0 (Background)`: #F8FAFC (Light Gray)
  - `Level 1 (Cards/Sheets)`: #FFFFFF (White)
  - `Level 2 (In-set elements)`: #F1F5F9 (Cool Gray)
- **Borders:** Instead of shadows, use 1px solid borders (#E2E8F0) to define boundaries.
- **Active Elevation:** When an element is focused or active, increase the border weight to 2px or change the border color to the Primary Navy.
- **Backdrop:** Use a high-density background blur (24px) for mobile navigation drawers and map overlays to maintain context without visual clutter.

## Shapes

Shapes are **Soft but Structured**. The system avoids hyper-rounded "bubble" aesthetics in favor of a precise, industrial feel.

- **Base (4px):** Standard buttons, input fields, and small cards. This creates a crisp, professional edge.
- **Large (8px):** Main content containers, modal sheets, and parking map clusters.
- **Special Cases:** Search bars on mobile use a `rounded-full` (Pill) treatment to signal "Global Search" and distinguish them from data entry fields.

## Components

### Buttons

- **Primary:** Deep Navy background, White text. High-contrast, no gradients. Square-ish (4px radius).
- **Secondary:** Transparent background, Navy border (1px).
- **Success:** Emerald background, White text. Used exclusively for final confirmation and "Active" session status.

### Inputs

- **Field Style:** White background, 1px Gray border. On focus, border transitions to 2px Navy.
- **Map Icons:** Instead of pins, use geometric "bay" indicators—small rectangles that mimic actual parking spots. Green for available, Amber for reserved, Light Gray for occupied.

### Cards

- **Parking Bay Card:** Displays the Bay ID in `mono-data` typeface prominently. Includes a secondary action for "Navigate" and a primary for "Book."
- **Status Chips:** High-contrast background (Emerald or Amber) with 10% opacity, and solid colored text for a modern, refined look.

### Navigation

- **Sidebar (Desktop) / Bottom Bar (Mobile):** Minimalist icons using 2pt stroke weight. No filled icons unless active.
- **Progress Steppers:** Thin 2px lines connecting circular nodes, reflecting a "route" or "path" metaphor.

### Data Visualization

- **Availability Meters:** Simple horizontal bars. Emerald represents open capacity. Avoid circular gauges to maintain the "linear/transit" visual language.
