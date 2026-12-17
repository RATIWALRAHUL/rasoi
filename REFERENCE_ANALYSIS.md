# Jaipur Rasoi — Reference A & Reference B Analysis

## 1. Reference A Dimensions & Section Boundaries (1024 × 1536 px)
Measured directly via pixel scanning on `qa/reference-jr.png` (`1024 × 1536`):

| Section | Vertical Band (y px) | Height (px) | Horizontal Bounds (x px) | Width (px) |
|---|---:|---:|---:|---:|
| Header | 0 – 55 | 55 | 43 – 987 | 944 |
| Hero | 60 – 345 | 285 | 42 – 960 | 918 |
| Explore Our Menu | 355 – 472 | 117 | 40 – 974 | 934 |
| Our Popular Dishes | 492 – 705 | 213 | 40 – 988 | 948 |
| Dining Experience Banner | 726 – 930 | 204 | 28 – 996 | 968 |
| Why Jaipur Rasoi Is Special | 945 – 1075 | 130 | 40 – 999 | 959 |
| Restaurant Statistics | 1089 – 1167 | 78 | 27 – 996 | 969 |
| What Our Guests Say | 1185 – 1280 | 95 | 38 – 1002 | 964 |
| App Promotion | 1280 – 1450 | 170 | 130 – 965 | 835 |
| Footer | 1450 – 1536 | 86 | 0 – 1024 | 1024 |

## 2. Extracted Design Tokens (Sampled from Reference A)
- Page Background: `#FBF6F0` / `#FCF8F2`
- Primary Dark Ink (Headings & Strong Labels): `#2A0F0C` / `#3B1F14`
- Body Copy Ink: `#4A332B`
- Primary Accent Yellow (Active pills, primary buttons, squiggle underlines): `#FDD729` / `#FFDB30`
- Soft Hero & Chef Yellow Card: `#FDDE5D`
- Brand Dot / Warm Spice Accent: `#E85D22`
- Dining Banner Cocoa Brown: `#4D281A`
- Promo Card Dark Brown: `#5C3219` (price highlight `#FFDB30`)
- Footer Umber Brown: `#402117`
- Statistics Cyan Strip: `#CCE9ED`
- Hero Scalloped Badge Brown: `#783C12` (cream text + gold crown)
- Explore Category Tiles (8 items, 84×84px, `rounded-[18px]`):
  1. Rajasthani Specials: `#FCE6DC` (peach)
  2. Thali: `#FDF2DB` (butter)
  3. Starters: `#FBE5DE` (blush-coral)
  4. Main Course: `#E7F2DE` (sage)
  5. Breads: `#F6EAD9` (sand)
  6. Rice & Biryani: `#F8DFEC` (rose)
  7. Desserts: `#ECE2F6` (lilac)
  8. Beverages: `#EFEFEF` (soft grey)
- Popular Dish Cards (5 cards, 144×144px, `rounded-[20px]`):
  1. Dal Baati Churma: `#FDC6A7` / `#FDE0CF` (peach)
  2. Laal Maas: `#FDEECE` (butter)
  3. Gatte ki Sabzi: `#D7EEF4` (sky cyan)
  4. Ker Sangri: `#F7DCEB` (rose)
  5. Pyaaz ki Kachori: `#FDF0CA` (warm yellow)

## 3. Typography
- Display Headings: **Fira Sans Condensed** (weights 700, 800; tight line-height `1.0`–`1.04`, tight tracking `-0.015em`). Selected after side-by-side browser renders comparing 18 Google Fonts against Reference A crops (`EXPLORE OUR MENU`, `Taste the Flavours of Jaipur`): matches the condensed proportions, double-story `a`, slanted top-left `t`, single-story `g` and `J` hook.
- Body & UI Controls: **DM Sans** (weights 400, 500, 600, 700), matching Reference A's crisp double-story `a`, compact line-height, and clean geometric readability.

## 4. Element Proportions at 1024px Reference Viewport
- Outer container max width: `1024px` with `px-[28px]` (`968px` content width for full-bleed banners like Experience & Stats, and `px-[40px]` visual alignment on inner sections).
- Header height: `55px`; `Home` pill `62×29px`, `Sign In` pill `83×28px`, cart badge `2`.
- Hero: Left column ~42%, right column ~58%; yellow rounded blob `536×245px` at right-bottom behind large 3/4-angle steel thali (`~400×280px` visual spread); scalloped brown crown badge `top-right`; 3 dots centered under hero right (`y≈334`).
- Explore Our Menu: `150px` left heading + yellow squiggle wave (`~50px` wide) + 8 tiles (`84×84px`) + white circular right arrow (`30×30px`).
- Popular Dishes: `150px` left heading + yellow squiggle wave + top filter bar (`All`, `Rajasthani`, `North Indian`, `Chinese`, `Fast Food`, `Desserts`, `View All ->`) + 5 cards (`144×144px`) with overlapping left/right white circular arrows (`34×34px`) and top-right outline heart icons.
- Dining Experience Banner: `968×204px`, `rounded-[24px]`, left interior photo (`376×168px`, `rounded-[16px]`), middle text + 3 orange burst strokes + `Learn More ->` button, right detailed Hawa Mahal architectural line art.
- Why Jaipur Rasoi Is Special: `150px` left heading + squiggle, 3 feature rows (`Authentic Recipes`, `Fresh Ingredients`, `Hygienic Dining`), thin vertical rule, yellow rounded card (`201×111px`) with cut-out hatted chef extending above top edge + 4 burst strokes, dark brown promo card (`262×122px`) `"Try Our Rajasthani Thali / Starting from ₹349"` + circular arrow + compact thali.
- Restaurant Statistics: `969×78px`, `rounded-[20px]`, `165px` heading + 4 columns divided by `1px` vertical dividers.
- Guest Testimonials: `150px` left heading + squiggle, 3 horizontal compact white cards (`~238px` wide, `rounded-[14px]`, soft shadow) with portrait avatar, 5 gold stars, quote, full name (`Neha Sharma`, `Rohit Mehta`, `Pooja Singh`), plus 2 small right circular arrows.
- App Promotion: Placed directly on `#FBF6F0` background (no outer box), two overlapping tilted phone mockups (`-8deg` and `+8deg`) rising up from the footer top edge flanked by yellow burst strokes, bold heading + copy + App Store & Google Play badges on right.
- Footer: `#402117` full-width `86px` bar (`1450–1536px`) with 6 columns.

## 5. Reference B Motion Specification (`media_1796119089329_50d72c8d.mp4`)
Analyzed across 41 full-duration frames (0–21.8s) + 100ms transition frames (`4.0s–5.6s`):
- **Motion Signature**: Circular/orbital arc plate handoff synchronized with foreground typography choreography and subtle organic background shift.
- **Timeline Phases (`duration ≈ 1.15s` forward, mirrored for backward)**:
  1. **t = 0.00s – 0.22s (Text Exit & Anticipation)**: Outgoing hero title, description, and badge fade/slide softly (`y: -14px`, `opacity: 0`, `power2.in`) right before/as the plate starts moving, ensuring zero visual collision. CTA buttons stay vertically locked in place (zero vertical jump).
  2. **t = 0.08s – 0.72s (Outgoing Plate Orbital Exit)**: Current dish plate sweeps along a curved left-downward arc (`x: 0 → -165px`, `y: 0 → +32px`, `rotation: 0° → -18°`, `scale: 1 → 0.88`, `opacity: 1 → 0`, `power2.inOut`) as if turning off a dial.
  3. **t = 0.14s – 0.96s (Incoming Plate Complementary Arc Entry)**: Incoming dish plate enters from the upper-right arc (`x: +175px → 0`, `y: -85px → 0`, `rotation: +20° → 0°`, `scale: 0.90 → 1.03 → 1`, `opacity: 0 → 1`) with a smooth curved midpoint (`y` descending smoothly onto the resting baseline as `x` arrives, `power3.out` settle) so it physically lands into the exact Reference A resting position.
  4. **t = 0.18s – 0.90s (Organic Yellow Blob Response)**: Background yellow shape performs a subtle breathing sway (`scale: 1 → 1.035 → 1`, `rotation: 0° → 1.8° → 0°`, `x: +8px → 0`) without unmounting or flickering.
  5. **t = 0.55s – 1.08s (Synchronized Content Reveal)**: As the incoming plate locks into alignment, the new heading slides/reveals gently (`y: +18px → 0`, `opacity: 0 → 1`, `power3.out`), followed `+0.10s` by the description and `+0.16s` by the scalloped badge (`scale: 0.86 → 1`, `opacity: 0 → 1`).
- **Reverse Navigation**: Reverses the orbital direction cleanly (incoming enters from left-downward arc while outgoing sweeps right-upward).
- **Interruption / Rapid Clicks**: Single `gsap.timeline` stored in a ref; any new slide transition calls `tl.kill()` and tweens smoothly from current live DOM transform values (`gsap.fromTo` / `gsap.to` cleanly resetting inactive slides) with zero overlapping ghost plates.
- **Reduced Motion**: Immediate swap with zero spatial travel/rotation.
