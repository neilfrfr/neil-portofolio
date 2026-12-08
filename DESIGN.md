---
name: Neil Francis Espinosa — Portfolio
description: A live academic directory filed as faculty submission folders, with manila folders, white sheets and violet RECEIVED stamps.
colors:
  paper: "#f6f6f2"
  sheet: "#ffffff"
  manila: "#efd9a3"
  manila-deep: "#e6cc8c"
  kraft: "#d9b77c"
  kraft-deep: "#c9a466"
  ink: "#1d1a14"
  ink-2: "#4a4130"
  ink-on-manila: "#54421f"
  rule: "#e3d6b8"
  rule-strong: "#c9b48a"
  preview-well: "#f4efe3"
  violet: "#5b3c8c"
  violet-wash: "rgba(91, 60, 140, 0.12)"
  danger: "#a3241c"
typography:
  display:
    fontFamily: "Work Sans, system-ui, sans-serif"
    fontSize: "clamp(2.6rem, 5.6vw, 4.25rem)"
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Work Sans, system-ui, sans-serif"
    fontSize: "clamp(1.9rem, 3.2vw, 2.5rem)"
    fontWeight: 700
    lineHeight: 1.12
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Work Sans, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.12
    letterSpacing: "-0.02em"
  sheet-title:
    fontFamily: "Work Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Work Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
    fontFeature: "\"tnum\""
  label:
    fontFamily: "Work Sans, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.45
  stamp:
    fontFamily: "Courier Prime, Courier New, monospace"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "0.04em"
rounded:
  stamp: "3px"
  control: "4px"
  folder: "10px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "24px"
  "6": "32px"
  "7": "48px"
  "8": "72px"
  "9": "112px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    padding: "12px 22px"
  button-primary-hover:
    backgroundColor: "#000000"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "12px 22px"
  button-ghost-hover:
    backgroundColor: "{colors.sheet}"
  button-small:
    padding: "8px 14px"
  folder-tab:
    backgroundColor: "{colors.kraft}"
    textColor: "{colors.ink}"
    rounded: "10px 10px 0 0"
    padding: "12px 20px 11px"
  folder-tab-active:
    backgroundColor: "{colors.manila}"
    padding: "12px 20px 15px"
  folder:
    backgroundColor: "{colors.manila}"
    rounded: "0 10px 10px 10px"
    padding: "{spacing.6}"
  sheet:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "0"
  stamp:
    textColor: "{colors.violet}"
    typography: "{typography.stamp}"
    rounded: "{rounded.stamp}"
    padding: "4px 8px 3px"
  search-field:
    backgroundColor: "{colors.sheet}"
    rounded: "{rounded.control}"
    height: "52px"
    padding: "0 16px"
  chip:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.stamp}"
    padding: "3px 9px"
  input:
    backgroundColor: "{colors.sheet}"
    rounded: "{rounded.control}"
    padding: "10px 12px"
---

# Design System: Neil Francis Espinosa — Portfolio

## Overview

**Creative North Star: "Faculty Submission Folders"**

The site is a faculty filing cabinet. Each document category is a manila folder with a kraft tab; each document is a plain white sheet filed inside it, showing its real first page under a title and a rotated violet RECEIVED date stamp. The ground is bright, cool office copier paper. Everything a professor needs to find a quiz or certificate sits on that one material metaphor, so recognition comes from the document itself rather than from decoration.

Density is calm and office-like: one sans family carries every word, ink is near-black and warm, and color is mostly the paper goods themselves (manila, kraft, white). Violet is ink from a rubber stamp and nothing else of consequence. Depth is physical: sheets cast a soft paper shadow and lift slightly when picked up. The world refuses the dark developer portfolio with a neon accent and the bare text list of links.

**Key Characteristics:**
- Cool office paper ground, manila folder fields, kraft tabs, white sheets.
- Real first-page previews as the primary recognition device.
- Violet stamp ink, Courier Prime, rotated, multiplied onto the sheet.
- Work Sans for everything outside a stamp.
- Square sheets; only folders and tabs carry the 10px corner.

## Colors

A paper-goods palette: four stationery neutrals carry the surfaces, warm inks carry the text, and one violet stamp ink carries the mark.

### Primary
- **Stamp Violet** (violet): the ink of RECEIVED and STATUS stamps, text selection, the focus ring, caret and form accent, and the signed-in Admin state. Its tint **Violet Wash** (violet-wash) is the focus halo around fields and the signed-in Admin fill.

### Neutral
- **Copier Paper** (paper): the page ground and the translucent sticky nav; also the inverse text on ink buttons and toasts.
- **Sheet White** (sheet): every filed document, card, modal, field and project file.
- **Manila** (manila): the folder field holding the sheet grid, the active tab, and the footer.
- **Manila Crease** (manila-deep): the edge line of folders, the active tab and the footer.
- **Kraft Tab** (kraft): inactive folder tabs, the 6px top band on project files, scrollbar thumb.
- **Kraft Edge** (kraft-deep): tab borders, the folder's bottom lip, list markers, footer dividers and link underlines, the portrait fallback initials.
- **Preview Well** (preview-well): the tray behind first-page previews, the portrait frame and the document viewer.
- **Ink** (ink): headings, body emphasis, primary buttons, active nav underline.
- **Ink Faded** (ink-2): secondary copy, meta, descriptions, nav at rest.
- **Ink on Manila** (ink-on-manila): notes, counts and copyright set on manila or kraft.
- **Rule** (rule) and **Rule Strong** (rule-strong): hairlines and dividers; ghost button, chip, select and field borders.
- **Danger** (danger): destructive hover on delete buttons and form errors.

### Named Rules
**The Stamp Ink Rule.** Violet is rubber-stamp ink. It marks stamps, selection, focus and the signed-in Admin state; it never fills a button, a heading, a link or a background panel.

**The Paper Goods Rule.** Surfaces are stationery: paper, sheet, manila, kraft, and the preview well that trays a document's first page. A new surface takes one of those, never a new tint.

## Typography

**Display Font:** Work Sans (with system-ui, sans-serif)
**Body Font:** Work Sans
**Label/Mono Font:** Courier Prime 700 (with Courier New, monospace), stamps only

**Character:** A sturdy, slightly warm grotesque does all the clerical work in tight negative tracking at heavy weights; a typewriter face appears only where a rubber stamp would.

### Hierarchy
- **Display** (800, clamp(2.6rem, 5.6vw, 4.25rem), 1.12, -0.035em): inner page titles. The Documents page uses a tighter clamp(2.5rem, 4.4vw, 3.5rem) so the folders reach the first viewport; the home name uses clamp(2.4rem, 4.6vw, 3.75rem) at -0.04em and line-height 1.
- **Headline** (700, clamp(1.9rem, 3.2vw, 2.5rem), -0.03em): section heads, footer call to action, case study titles, the about lede.
- **Title** (700, 1.5rem, -0.02em): folder heads, project file titles, timeline roles, modal titles.
- **Sheet title** (600, 1rem, 1.3): document titles on sheets; underlines on hover.
- **Body** (400, 1rem, 1.6, tabular figures): copy in Ink Faded, capped at 60 to 70ch. Ledes step up to 1.1875rem at 1.5.
- **Label** (500, 0.8125rem): tab counts, chips, sheet meta, copyright.
- **Stamp** (Courier Prime 700, 0.75rem, 0.04em): the stamp date; its header word sits at 0.625rem, 0.18em tracking, uppercase, over a 1px rule.

### Named Rules
**The Typewriter Stays In The Stamp Rule.** Courier Prime appears only inside stamps and status marks. Every other word, including counts, dates in meta and keyboard hints, is Work Sans.

## Layout

A single 1240px container with a fluid gutter (clamp(20px, 4vw, 56px)) under a 68px sticky nav. Sections breathe on a 72px block rhythm (48px under 640px), drawn from a 4px-based spacing scale (4, 8, 12, 16, 24, 32, 48, 72, 112).

Inner pages open with a page head: title and lede at left, a tool (the 520px search field on Documents) aligned to the bottom at right, collapsing to one column under 960px. Below sits the cabinet: a horizontally scrolling row of folder tabs that overlaps the folder by 1px, then the manila folder holding an auto-fill sheet grid (232px minimum columns, 24px gaps; 150px minimum and 12px gaps under 640px). The home page repeats the same tabs and folder as its academic record. Projects and the about page set white sheets directly on the paper ground; the experience timeline is a two-column 220px period plus content list under a 1px ink rule.

Breakpoints: 960px (grids to one column), 820px (nav collapses to a drop-down sheet), 640px (compact folder, smaller tabs, stamps shrink, sheet descriptions hide).

## Elevation & Depth

Depth is physical paper. Sheets and cards rest with a short contact shadow plus a soft fall, and lift 4px with a longer shadow when hovered or focused. The folder casts a single deep, tight shadow below its kraft lip. Nothing glows; modals sit on a 55% black scrim.

### Shadow Vocabulary
- **Sheet rest** (`0 1px 2px rgba(0,0,0,0.12), 0 4px 14px -6px rgba(0,0,0,0.25)`): every sheet, card, skill group, project file and the search field.
- **Sheet lift** (`0 2px 4px rgba(0,0,0,0.12), 0 16px 32px -12px rgba(0,0,0,0.38)`): hovered or focused sheets, the tilted portrait ID card, toasts.
- **Folder** (`0 1px 0 #c9a466, 0 24px 40px -28px rgba(0,0,0,0.45)`): the manila folder's lip and drop.
- **Modal** (`0 30px 60px -20px rgba(0,0,0,0.5)`): dialogs and the document viewer.

### Named Rules
**The Picked-Up Sheet Rule.** A sheet rises only in answer to the hand: hover or focus lifts it 4px over 0.3s on the out-expo curve. At rest everything lies flat on its folder.

## Shapes

Sheets are square-cornered paper. Folders and tabs are the only round forms: tabs are 10px on their top corners only, and the folder is 10px everywhere except the top-left corner, where the first tab joins it (all four corners round when no tab joins, and the top two go square on narrow screens). Controls use a small 4px corner; stamps, chips and keycaps use 3px. Stamps are rotated between -4 and -9 degrees, cycling per sheet, and the portrait ID card tilts -2 degrees. Project files and case studies carry a 6px kraft band across their top edge like a file label.

## Components

### Buttons
Plain, inked and businesslike.
- **Shape:** small corner (4px).
- **Primary:** Ink fill, Copier Paper text, 600 weight at 0.9375rem, 12px by 22px.
- **Hover / Focus:** goes to pure black and lifts 1px; focus is the 2px violet ring at 3px offset.
- **Ghost:** transparent with a Rule Strong border; hover fills Sheet White with an Ink border.
- **Small:** 8px by 14px at 0.875rem, used inside folder heads and section heads.

### Folder tabs
Kraft tabs that physically sit behind the folder. Inactive tabs drop 4px and lift to 1px on hover; the active tab turns Manila, sits flush and grows 4px taller to join the folder. Each carries a label-sized count in Ink on Manila.

### Folder
The Manila field that holds the sheet grid, with a folder head (title, note, sort select, admin action) above. 32px padding, 16px on narrow screens.

### Sheet (signature)
A white document: a 3:2 Preview Well showing the real first page (contained with a slight drop shadow for PDFs, cover-cropped from the top left for images, a document icon placeholder when there is no thumbnail), then the title, a one-line description and meta. The whole sheet is one button that opens the viewer. Admin edit and delete sit as 34px icon buttons at the top left.

### Stamp (signature)
Courier Prime in violet, 2px violet border, 3px corner, multiplied onto the sheet at its bottom right, with a small uppercase header word (RECEIVED, STATUS) over a rule. When a folder changes, stamps press in: scale 1.45 to 0.97 to 1 with a blur clearing, 0.42s, staggered 40ms per sheet. Project files carry a smaller inline status mark in the same ink.

### Inputs / Fields
- **Search field:** 52px Sheet White bar, 1px Ink border, sheet-rest shadow, search icon and a "/" keycap; focus adds a 3px Violet Wash halo and hides the keycap.
- **Form fields and selects:** Sheet White, Rule Strong border, 4px corner; focus turns the border violet with the Violet Wash halo. Errors are Danger text.

### Chips
Tech and skill chips: Copier Paper fill, Rule border, 3px corner, label type.

### Navigation
Sticky 68px bar on translucent Copier Paper with backdrop blur and a Rule bottom line. Name at left in 800 weight; links at 0.9375rem 500 in Ink Faded, the current page in Ink with a 2px ink underline. The Admin button is a ghost outline that turns violet when signed in. Under 820px the links drop into a full-width paper sheet with hairline separators.

### Viewer
A 1000px modal sheet: title and meta header, a Preview Well body holding the PDF frame or image, and a footer of download and open actions.

## Do's and Don'ts

### Do:
- **Do** file every document as a white sheet inside a Manila folder, with its real first page as the preview.
- **Do** date sheets with the violet RECEIVED stamp, rotated and multiplied, in Courier Prime.
- **Do** keep sheets square; give the 10px corner only to folders and tabs.
- **Do** lift sheets with the sheet-lift shadow on hover and focus only.
- **Do** set notes and counts on manila or kraft in Ink on Manila, not Ink Faded.
- **Do** make empty states finished: a white sheet with a dashed Rule Strong border, a plain sentence and an action.

### Don't:
- **Don't** use violet as a button fill, heading color, link color or panel background.
- **Don't** set Courier Prime outside a stamp or status mark.
- **Don't** introduce surface tints beyond paper, sheet, manila, kraft and the preview well.
- **Don't** build a dark developer portfolio with a neon accent, or reduce the directory to a plain text list of links.
