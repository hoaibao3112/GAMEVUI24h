---
name: "Quán Cờ Vỉa Hè"
description: "Warm, tactile, stylized low-poly 3D Vietnamese sidewalk cafe chess game UI with rounded panels, bold readable Vietnamese typography, and late-afternoon golden-hour tones."
---

## Overview

**Quán Cờ Vỉa Hè** is a 3D online multiplayer chess game set in a lively Vietnamese sidewalk cafe at golden hour. The UI balances cozy street-cafe warmth with crisp, glanceable game readability: chunky rounded wooden and cream panels, bold tactile buttons, and clear chess notation and timers that never obscure the 3D scene.

- **Personality:** Cozy, witty, street-smart, welcoming.
- **Target Audience:** Casual and competitive Vietnamese chess players looking for a social, atmospheric online cafe experience.
- **Design Style:** Tactile Game UI / Stylized Low-Poly Warmth — soft rounded containers (`16px`–`24px`), crisp `2px`–`3px` dark-brown borders (`#2E2019`) with tactile bottom-lip depth, and warm cream (`#FFF6E5`) cards floating over golden late-afternoon 3D cafe scenes.

## Colors

The palette preserves the five signature sidewalk-cafe colors verbatim alongside tonal spreads for surface tiers, borders, and feedback states:

- **Warm Yellow (`#F2B441`):** Primary action buttons, ELO/coin highlights, active turn indicators, and golden-hour accents. Paired with Dark Brown (`#2E2019`) text.
- **Brick Red (`#C4512D`):** Secondary emphasis, challenge CTAs, alert badges, and terracotta tile accents.
- **Leaf Green (`#3F7D5A`):** Online status, puzzle success, valid move indicators, and tamarind foliage accents.
- **Dark Brown (`#2E2019`):** Primary ink, panel borders, HUD backdrop overlays, and roasted-coffee depth.
- **Cream (`#FFF6E5`):** Primary card and modal surface, mimicking aged cafe walls and paper menus.

```yaml
colors:
  warm-yellow: "#F2B441"
  on-warm-yellow: "#2E2019"
  brick-red: "#C4512D"
  on-brick-red: "#FFFFFF"
  leaf-green: "#3F7D5A"
  on-leaf-green: "#FFFFFF"
  dark-brown: "#2E2019"
  on-dark-brown: "#FFF6E5"
  cream: "#FFF6E5"
  on-cream: "#2E2019"
  surface: "#FFF6E5"
  on-surface: "#2E2019"
  surface-container-low: "#FFEED9"
  surface-container: "#F7DDD2"
  surface-container-high: "#F1E0CA"
  on-surface-variant: "#54433B"
  outline: "#87736A"
  outline-variant: "#DAC2B7"
  primary-90: "#FFDEAB"
  primary-95: "#FFEED9"
  secondary-30: "#852402"
  secondary-95: "#FFEDE8"
  tertiary-30: "#0C5132"
  tertiary-95: "#C0FFD6"
  neutral-20: "#3C2D26"
  neutral-30: "#54433B"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  error-container: "#FFDAD6"
  on-error-container: "#410002"
```

## Typography

All UI text is in Vietnamese, requiring full diacritic clarity at every scale. **Baloo 2** brings chunky, friendly, rounded character to game titles and modal headings. **Nunito** handles body copy, player names, chat, and button labels with high legibility. **JetBrains Mono** renders chess clocks, ELO ratings, coin counts, and algebraic move lists with `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Baloo 2"
    fontSize: 48px
    fontWeight: 800
    lineHeight: 54px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Baloo 2"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Baloo 2"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Baloo 2"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Nunito"
    fontSize: 20px
    fontWeight: 800
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Nunito"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Nunito"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Nunito"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Nunito"
    fontSize: 15px
    fontWeight: 800
    lineHeight: 20px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Nunito"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-lg:
    fontFamily: "JetBrains Mono"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.5px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop web game layout designed for a `16:9` viewport (`1600x900` / `1280x720` safe). Full-bleed 3D cafe canvas sits beneath floating HUD clusters anchored to screen corners with `24px` outer safe margins, leaving the center unobstructed for gameplay. Modals and popups center with generous breathing room. Built on a strict `4px` / `8px` spacing grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 24px
```

## Elevation & Depth

Tactile game depth combines crisp `2px`–`3px` `dark-brown` (`#2E2019`) outlines with solid offset bottom shadows (`0 4px 0 #2E2019` on buttons and cards) that mimic wooden game pieces and painted cafe signs. HUD panels over 3D scenes use solid `cream` (`#FFF6E5`) or semi-opaque `dark-brown` (`#2E2019/90`) without heavy blur so text stays razor-sharp.

## Shapes

Generous rounded corners give every panel, button, avatar frame, and chess tile a friendly, low-poly toy-like feel.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 16px
  lg: 20px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Snappy, tactile game feedback: buttons press down (`translateY(2px)`) in `100ms` with matching shadow compression; popups scale-fade in over `220ms`; chess pieces and active turn rings pulse subtly without distracting loops.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Friendly, colloquial Vietnamese sidewalk-cafe banter — warm, inviting, and clear ("Vào quán", "Thách đấu", "Để sau", "Giải").
- **Capitalisation:** Sentence case for all buttons, headings, and HUD labels.
- **Terminology:** Consistent Vietnamese chess terms: *ELO*, *Xu* (coins), *Nước đi* (moves), *Xin hòa* (offer draw), *Đầu hàng* (resign), *Chiếu hết trong 2 nước* (mate in 2).
- **Numbers:** Timers in `MM:SS` (`05:00`, `03:42`), ELO and coins formatted with `tabular-nums`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Avatar** → `@components/avatar.html` — `avatar-image`, `avatar-editable`
- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
