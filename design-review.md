# Cantusbuch — Design Audit

## TL;DR

Cantusbuch is a heritage songbook with rich character — student fraternity, Latin, hymns, conviviality, ceremony. The current screen reads as an unfinished prototype: cold grey background, generic boxed search, all-bold floating list rows, no design system.

**Decided direction:**
- **Polish the current flat list** (no structural pivot to tiles/tabs).
- **Light mode default**, fully iOS 26 Liquid Glass / glassmorphism compliant.
- **Duotone gradients + SF Symbols** for category visual identity (free, scalable, no commissioning needed).
- The grey circular gear floating bottom-right in the screenshot is the **Expo dev menu**, not part of the app — ignore it.

---

## 1. The big-picture problems

### 1.1 Background `#E5E5E5` is the design crime
- That exact cold grey is the Figma default frame fill. It looks like a placeholder, not a design.
- It kills depth: rows have no surface to rest on, the search bar sits inside the same value field, nothing pops.
- For light mode glassmorphism we want a warm off-white (`#FAFAF8` / `#FBFAF7`) — slight bookish/paper warmth without yellowing.

### 1.2 Solarized `#586E75` text on grey
- Solarized text colors were tuned for Solarized backgrounds. Pasting them onto `#E5E5E5` causes a muddy, low-contrast feel. WCAG AA contrast is borderline at best.
- The lavender `#986ABC` accent and Solarized greys are from two unrelated design systems mashed together. Pick one palette and commit.

### 1.3 No iOS 26 Liquid Glass material anywhere
Modern iOS 26 surfaces use **refractive glass translucency, backdrop blur, soft shadows, concentric corner radii**. Currently nothing in Cantusbuch uses these materials. Every candidate surface (search field, filter row, header strip, bottom controls, modals, toasts) should be reworked as a glass surface.

Key Liquid Glass principles to embrace:
- **Translucent layers** that show content blurred behind them
- **Concentric corner radii** — inner element radius ≤ outer container radius
- **Soft 1-axis shadows** (y-offset, large blur, low alpha) — not the heavy multi-axis drop shadows of pre-iOS 26
- **Edge highlights** — subtle inner stroke at ~6% white on glass surfaces
- **Reduce Transparency fallback** — every glass surface needs an opaque variant for accessibility

---

## 2. List of songs (rows)

### 2.1 Rows have no separation
- No dividers, no card surfaces, no shadows, no zebra striping, no press state. Just floating text on flat grey.
- Every row is `Inter SemiBold 18px` — that's a heading weight applied to every list item. Visual hierarchy collapses; everything screams equally.

### 2.2 Inconsistent visual rhythm
- "Es zog ein Fuhrmann" has a **leading space** in the data (visible indent on row 1). Screen readers will announce " space, E-S Z-O-G..."
- Heart icons are filled purple on bookmarked rows, missing on others — the right edge of the list looks ragged.
- "korp! Sakala" is **intentionally lowercase** — official branding, do not capitalize. Verified against [sakala.ee/lauluraamat](https://sakala.ee/lauluraamat). The visible "break" in alphabetic cadence (Es, Gaudeamus, Hämäläisten, korp!, korp!, korp!, Leinalaul) isn't a bug to fix at the data layer — it's an argument for **category grouping with sticky section headers**, so the three "korp! Sakala" entries cluster together under their own heading instead of sitting between unrelated songs.

### 2.3 Category is invisible, even though it's the only metadata that's consistent
The real list problem isn't "missing subtitle text" — I initially overreached with an Apple-Music-style "needs composer/language/length/key" critique, but the data doesn't support that:

- `author` is present on only **214/528 songs (40%)** and is often an empty string. Showing it inconsistently looks worse than not showing it.
- `length` and `language` **don't exist** in the data model. Length isn't even meaningful — this is a songbook, not a streaming app, there's no audio.
- `key` only exists for the 29% of songs with chords, and it's already shown on the detail screen via the transpose label.

What IS consistent: every song has a `category` (`ametlikud-laulud`, `hümnid`, `eestikeelsed-laulud`, `võõrkeelsed-laulud`, `jõulu--ja-kirikulaulud`). That category is the only metadata worth surfacing in the list — and right now it's invisible. The flat list mixes hymns, fraternity songs, national anthems, mourning songs, Christmas songs with no visual cue.

**Actionable fix:**
- Single-line rows (don't fabricate a subtitle).
- **Leading 24×24 category badge** (gradient + SF Symbol) per row — see §7. This is where category metadata lives visually.
- **Sticky section headers** when the "Kõik" filter is active — the three "korp! Sakala" songs cluster together, the four national anthems cluster together, etc.
- `author` stays where it already is: on the detail screen, where 40% coverage is fine because empty rows aren't lined up next to populated ones.

### 2.4 "Has chords" indicator is buried
- The guitar icon is the same purple, same size, same weight, same alignment as the heart. They visually collide.
- "Has chords" deserves a distinct treatment — a small text chip "♬" or "Am" in a glass capsule, not a competing icon.

---

## 3. Search bar — should be Liquid Glass

- Current: 1px border box with flat fill — looks like a Bootstrap form input from 2014.
- iOS 26 target: a **translucent capsule** that sits over content with backdrop blur, no border (or hairline at ~8% black), soft inner shadow, integrated cancel button on focus.
- Padding inside is uneven (`padding: 10` hardcoded on the icon).
- No `returnKeyType="search"`, no `clearButtonMode`, no `autoCorrect={false}` (relevant for foreign-language titles like "Gaudeamus", "Hämäläisten").
- **Strong option to consider:** float the search bar **at the bottom** in a Liquid Glass capsule (Apple Maps / Apple Music iOS 26 pattern). Thumb-reach, doesn't compete for visual hierarchy at the top, and lets the song list breathe edge-to-edge.

---

## 4. Category / favorites filter — replace with glass filter chips

This row is the worst piece of interaction design on the screen:

- **"Kõik laulud" with an `⇕` icon** — the icon (`arrow-expand-vertical`) doesn't communicate "category picker". It looks like a sort/resize handle.
- The heart filter on the far right is a **completely separate control** doing a completely separate thing (filter by favorites) — same y-position, same color, no visual grouping, but secretly mutates the same `category` state.
- The heart icon means "favorite" on individual rows but "filter by favorites" up here. Same icon, two meanings.
- No result count ("125 laulu") — Apple Music, Mail, and Files all show counts.

Replace with a horizontally-scrolling row of **Liquid Glass filter chips**:

```
[ Kõik ] [ Hümnid ] [ Korporatsioon ] [ Akadeemiline ] [ ★ Lemmikud ] [ ♬ Akordidega ]
```

- Glass pill, ~36pt tall, translucent white with backdrop blur
- Selected state: brand-color tint inside the glass + subtle elevation
- "Lemmikud" lives in the same chip set, killing the ambiguity
- Result count line beneath: `125 laulu` in tertiary text

---

## 5. Typography system (the missing piece)

You have Inter and Poppins loaded but no scale. Define:

| Role | Family / weight / size / line-height |
|---|---|
| Display (large title) | Poppins SemiBold 34 / 41 |
| Title 1 | Poppins SemiBold 22 / 28 |
| Title 2 / row title | Inter SemiBold 17 / 22 |
| Body | Inter Regular 15 / 22 |
| Subhead / row subtitle | Inter Regular 13 / 18 |
| Caption / metadata | Inter Medium 12 / 16 |
| Tab / chip label | Inter SemiBold 13 / 18 |

Right now everything is `Inter_600SemiBold 18` and the result is monotone.

---

## 6. Color system — Light Mode + Liquid Glass

Drop Solarized and the current grey background entirely. Replace with:

### Base
| Token | Value | Use |
|---|---|---|
| `background.primary` | `#FAFAF8` | Screen background (warm off-white) |
| `background.elevated` | `#FFFFFF` | Cards, sheets, modals |
| `background.tinted` | `#F4F2EE` | Grouped list background |

### Glass materials
| Token | Value |
|---|---|
| `glass.thin` | `rgba(255,255,255,0.55)` + blur(20px) + 1px inner highlight `rgba(255,255,255,0.6)` |
| `glass.regular` | `rgba(255,255,255,0.7)` + blur(28px) + 1px inner highlight |
| `glass.thick` | `rgba(255,255,255,0.82)` + blur(36px) + 1px inner highlight |
| `glass.fallback` | Solid `#FFFFFFCC` (used when Reduce Transparency is on) |

### Brand
| Token | Value | Use |
|---|---|---|
| `brand.primary` | `#7C5BC9` | Primary actions, selection, brand accent (committed purple) |
| `brand.primaryHover` | `#6E3FCF` | Pressed/hover |
| `brand.tint` | `rgba(124,91,201,0.12)` | Selected chip background, subtle highlights |

### Text
| Token | Value |
|---|---|
| `text.primary` | `#1B1A1F` |
| `text.secondary` | `#6B6B73` |
| `text.tertiary` | `#9B9BA3` |
| `text.onBrand` | `#FFFFFF` |

### Shadow
| Token | Value |
|---|---|
| `shadow.glass` | `0 1px 8px rgba(28,28,30,0.06), 0 8px 24px rgba(28,28,30,0.08)` |
| `shadow.card` | `0 1px 4px rgba(28,28,30,0.04), 0 4px 12px rgba(28,28,30,0.06)` |

---

## 7. Category visual identity — duotone gradients + SF Symbols

A consistent, free, scalable way to give each category a face. No commissioning, no licensing, no sourcing. Each category gets a 2-stop gradient + a single SF Symbol glyph. Used as:

- A small **leading badge** on each row (24×24 rounded square with gradient + glyph) so users can scan-spot category at a glance
- The **section header accent** when grouped
- The **filter chip tint** when selected

| Category | Gradient stops | SF Symbol |
|---|---|---|
| Hümnid | `#1E40AF → #3B82F6` (Estonian flag blues) | `flag.fill` |
| korp! Sakala | `#0E5E2D → #7C5BC9` (sash green→violet) | `shield.lefthalf.filled` |
| Akadeemiline | `#7E2D26 → #B8651A` (burgundy → laurel) | `laurel.leading` |
| Joogilaulud | `#B8651A → #E8A53A` (amber) | `mug.fill` |
| Leinalaulud | `#3B4252 → #5E6776` (slate) | `flame` |
| Rahvalaulud | `#6B4423 → #A07853` (earth) | `leaf.fill` |
| Lemmikud (filter) | `#E76A8B → #FFB672` | `heart.fill` |
| Akordidega (filter) | `#7C5BC9 → #3B82F6` | `music.note.list` |

> Note: SF Symbols are iOS-only. For Android use Material Symbols equivalents (`flag`, `shield`, `local_bar`, `local_florist`, `whatshot`, `eco`, `favorite`, `queue_music`). Or commit to a single icon family across platforms (e.g., Phosphor) for visual consistency.

---

## 8. Detail screen (code-only review, not in screenshot)

- Title color `#8E7CC3` (detail) vs. `#986ABC` (list). Two near-identical-but-different brand purples. Commit to one: `#7C5BC9`.
- Lyrics font is `Poppins_500Medium 16/24` — readable but plain. Lyrics deserve a more characterful serif (Lora, Newsreader, Source Serif) or at least a deliberate weight system.
- Chord controls (transpose −/+/reset) are unstyled grey squares. Should be a single horizontal **Liquid Glass pill** containing all three actions + a clear "key" indicator.
- Broadcast confirmation uses `Alert.alert` — jarring system modal. Should be a Liquid Glass **toast/snackbar** consistent with the in-app broadcast UI.

---

## 9. Accessibility & i18n gaps

- Probable contrast failures (grey-on-grey).
- No `accessibilityLabel` on icon-only buttons (heart, guitar, expand-vertical).
- Heart icon ambiguity (favorite vs. filter) — bad for screen readers.
- Mixed languages in titles (English, Estonian, German, Latin, Finnish) with no language flag/badge — opportunity for a tiny language tag in the row subtitle.
- Estonian alphabet sorting (ä, ö, õ, ü) — confirm it's locale-correct, not ASCII byte-order.
- **Reduce Transparency**: every glass surface needs an opaque fallback. Implement via `AccessibilityInfo.isReduceTransparencyEnabled()`.
- **Reduce Motion**: any glass shimmer/morph animations need a static fallback.

---

## Reference apps — iOS 26 Liquid Glass exemplars

| App | What to study |
|---|---|
| **Apple Music (iOS 26)** | Floating bottom Liquid Glass capsule with mini-player + nav + search. Edge-to-edge content. Large title pattern that compresses on scroll. The screenshot you sent is the definitive reference. |
| **Apple Maps (iOS 26)** | The canonical reference for a floating-bottom glass search field that expands into a sheet. |
| **Apple Settings (iOS 26)** | Light-mode glassmorphism in a list app. Grouped cells, translucent header strip, hairline separators. Closest in *category* to Cantusbuch. |
| **Apple Notes (iOS 26)** | Glassmorphic toolbars over reading content. Reference for the detail-screen toolbar. |
| **Apple Photos (iOS 26)** | How filter pills work in Liquid Glass — selection, tint, animation. |
| **Apple Music — Library tab** | The row pattern: leading artwork, two-line title/subtitle, trailing accessory. Closest to what each Cantusbuch song row should look like. |
| **Things 3** | Pre-Liquid-Glass but the typographic and spacing reference for any list-detail iOS app. |
| **Bear** | Light, calm, single brand color used confidently. Reference for warm off-white backgrounds. |
| **Reeder 5** | Reading-focused typography for the song detail screen. |

---

## Next steps — actionable, in priority order

1. **Define design tokens** (`src/theme/tokens.ts`)
   - All color / typography / spacing / shadow / glass values above
   - Light mode only for now; structure so dark mode can be added later
2. **Replace `useTheme.ts` palette**
   - Drop Solarized, drop `#E5E5E5`, drop second purple
   - Commit to `#7C5BC9` brand
3. **Build a `<GlassSurface>` primitive**
   - Wraps `expo-blur` `BlurView` with consistent intensity/tint/border
   - Auto-falls-back to opaque when Reduce Transparency is on
   - Use for: search, filter chips, bottom bar, toasts, transpose toolbar
4. **Redesign the search field**
   - Liquid Glass capsule, polished native behavior (`returnKeyType`, `clearButtonMode`, no autocorrect)
   - Decide: top-of-header vs. floating-bottom (recommend floating bottom)
5. **Replace category/favorites row with horizontal Liquid Glass filter chips**
   - Lemmikud + Akordidega live in the same chip set
   - Result count line beneath
6. **Redesign list row**
   - **Single-line title** (Inter SemiBold 17). The data doesn't reliably support a subtitle — see §2.3.
   - **Leading 24×24 category badge** (gradient + SF Symbol) — the row's metadata anchor.
   - Trailing accessories in a fixed-width zone (kills the ragged right edge): small glass "♬" chip when `chords=true`; small heart icon only when bookmarked.
   - Press state: subtle scale + tinted background.
7. **Add large-title header**
   - Wordmark "Cantusbuch" or "Laulik" — pick one
   - Settings gear top-right inside the header
   - Use `react-native-screens` large-title behavior so it compresses on scroll
8. **Group list by category when "Kõik" filter is active**
   - Sticky section headers with the category gradient as a 2px accent strip
9. **Fix data hygiene**
   - Strip leading whitespace from titles (e.g. "Es zog ein Fuhrmann")
   - **Do not** auto-capitalize "korp!" — it's intentionally lowercase per official branding ([sakala.ee/lauluraamat](https://sakala.ee/lauluraamat)). Any alphabetic-sort / title-case helpers must preserve it verbatim.
10. **Detail screen pass**
    - Unify brand purple
    - Replace `Alert.alert` broadcast confirmation with glass toast
    - Liquid Glass transpose pill
    - Consider serif for the song title
11. **App icon + splash refresh** carrying the new gradient/symbol motif

---

## Open questions

- [ ] Search bar location: top-of-header, or floating bottom (Apple Maps style)?
- [ ] Wordmark: "Cantusbuch" or Estonian "Laulik" or both?
- [ ] Section grouping: default-on when "Kõik" chip is selected, or always on?
- [ ] Serif for song titles in the detail screen — yes/no, which family (Lora / Newsreader / Source Serif / GT Sectra)?
- [ ] Icon family: SF Symbols (iOS-only) + Material on Android, or single cross-platform family (Phosphor / Lucide)?
- [ ] Custom app icon redesign in scope for this pass?
- [ ] Should "Akordidega" actually be a chip, or stay as a row badge only?
