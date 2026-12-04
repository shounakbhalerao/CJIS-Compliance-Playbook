# Design system

How this site looks and why. Read this before changing any component.

## 1. The diagnosis

The first build was styled as a generic documentation site: centred hero, rounded cards,
uppercase monospace micro-labels, a single accent colour applied decoratively. It worked,
and it had no identity. Three specific failures:

**It was a category error.** The source is a 473-page federal instrument with its own
numbering apparatus, its own enforcement semantics, and heavy internal cross-reference. It
was presented like a product landing page.

**There was no persistent wayfinding.** A reader on `/modules/01-...` could not see the
shape of the document or where they sat inside it. For a 473-page text, that is the single
most damaging omission.

**The chrome carried no information.** Cards, borders and labels were decoration. Nothing
in the visual language told you whether a control was enforceable today.

## 2. Principles

Five rules. Each is falsifiable: if a design decision violates one, it is wrong.

1. **The apparatus is the identity.** Section marks (`§1.4`), control ids (`AC-2(5)`),
   priority markings and page citations are what make this document unlike any other.
   They get the distinctive typeface, the accent colour and consistent treatment
   everywhere. We do not invent decorative motifs to compete with them.

2. **Enforcement status is never more than one glance away.** Every control, module and
   list row carries its status. A reader must never have to open something to learn
   whether it binds them today.

3. **Rules over boxes.** Depth comes from hairline rules, surface steps and typography,
   not from rounded cards and drop shadows. Legal reference works in registers and
   columns. Corner radius is 2px to 4px, never 10px.

4. **Density is a feature.** This audience is scanning for a control, not being onboarded.
   Prefer compact rows, tabular data and a visible hierarchy over generous whitespace and
   hero sections.

5. **Every claim is one click from its page.** Citations are interactive, always, and
   styled consistently enough to be recognised mid-sentence.

## 3. Identity

The concept is **the instrument**: a working legal text, not a brochure about one.

The closest reference points are legal research interfaces rather than developer
documentation: the eCFR's hierarchical navigation, Cornell LII's treatment of
cross-references as first-class objects, and the status-flag convention that Westlaw and
Lexis use to tell a researcher at a glance whether an authority is still good law.

That last one is the direct model for our priority markings. A reader of case law needs to
know "is this still good law" before reading a word of it. A reader of CJISSECPOL needs to
know "is this sanctionable today" before reading a word of it. Same problem, so we borrow
the same solution: a persistent status flag, in a fixed position, with a fixed colour
vocabulary.

**Typeface: IBM Plex.** Self-hosted, three family members doing three jobs:

| Family | Role | Why |
| --- | --- | --- |
| IBM Plex Serif | Body prose, headings | Institutional serif, designed for sustained reading. Signals "document" not "app". |
| IBM Plex Sans | UI, navigation, labels, tables | Neutral, high legibility at small sizes. Stays out of the way. |
| IBM Plex Mono | Control ids, section marks, citations, page numbers | Gives the apparatus a distinct voice. Tabular figures align in columns. |

Plex was commissioned as a corporate typeface and reads as official without costume
drama. The three members share metrics, so mixing them in one line (which we do constantly,
in prose containing `AC-2`) does not look accidental.

**Accent: brass.** Law-library gilt on dark leather, and a deliberate move away from the
default documentation blue. Brass carries links, section marks, control ids and active
navigation. It is the only hue used for interaction, so anything brass is actionable or is
apparatus.

## 4. Colour

Dark is the primary theme and was designed first. Light is a faithful translation, not an
afterthought.

### Surface layering

Taken from the [Atlassian elevation model](https://atlassian.design/foundations/elevation):
in dark mode, depth is carried by **surface colour steps**, not by stronger shadows.
Atlassian's own dark tokens step `DarkNeutral100 → 200 → 250` as elements rise, and pair
each raised surface with a matching shadow rather than relying on shadow alone. We use four
steps:

| Token | Role |
| --- | --- |
| `--surface-sunken` | Page background behind content. Wells, code blocks, table headers. |
| `--surface` | Default content surface. |
| `--surface-raised` | Cards, popovers, the navigation rail. |
| `--surface-overlay` | Search dialog, drawers. Paired with a shadow. |

In dark these get progressively lighter. In light they are near-white and separation comes
from `--border` instead. **Never simulate dark-mode elevation by darkening a shadow.**

### Text

Three weights of emphasis, matching Atlassian's `text` / `text.subtle` / `text.subtlest`
structure:

| Token | Use |
| --- | --- |
| `--text` | Body and headings. |
| `--text-subtle` | Secondary prose, descriptions, table cells. |
| `--text-subtlest` | Metadata, counts, timestamps, disabled. |

Dark-mode text is a warm off-white, never `#fff`. Pure white on near-black causes halation
and is tiring over a 9-minute read.

### Status vocabulary

Fixed meanings. These colours are never used decoratively.

| Status | Meaning | Hue |
| --- | --- | --- |
| **In force** | Existing (v5.9 carryover) or Priority 1. Sanctionable today. | Green |
| **Zero-cycle** | Priority 2 to 4. Real requirement, not yet sanctionable. Ends 2027-09-30. | Neutral slate |
| **Advisory** | Non-normative. Appendix G. | Amber |
| **Caution** | Common misreading, trap. | Red-orange |

Status is never encoded by colour alone. Each flag carries a text label and a shape, so it
survives greyscale and colour-vision deficiency.

### Contrast floor

Body text meets WCAG AA at 4.5:1 minimum against its surface. Large text and non-text
indicators meet 3:1. Brass on dark surfaces was chosen at a lightness that clears 4.5:1;
in light mode brass darkens substantially to hold the same floor.

## 5. Typography

The scale follows [Material 3's role-based thinking](https://m3.material.io/styles/typography/type-scale-tokens):
name by role, not by size, so a component can change scale without renaming. M3's baseline
also drives two ratios we adopt:

- **Line height ~1.2 for display and headings, 1.4 to 1.5 for body.**
- **Tracking tightens as size grows and loosens as size shrinks.** M3 tracks Display Large
  at −0.25 and Label Medium at +0.5. We do the same: negative tracking on large headings,
  positive on small caps and labels.
- **Measure of 50 to 75 characters.** Our prose column is capped at 68ch.

| Role | Size (fluid) | Line height | Family | Use |
| --- | --- | --- | --- | --- |
| `display` | 2.0 to 3.0rem | 1.08 | Serif | Page title only, once per page |
| `headline` | 1.5 to 2.0rem | 1.15 | Serif | `h2` section openers |
| `title` | 1.15 to 1.4rem | 1.25 | Serif | `h3` |
| `subtitle` | 1.0 to 1.1rem | 1.35 | Sans 600 | `h4`, card titles |
| `body` | 1.0 to 1.06rem | 1.65 | Serif | Prose |
| `body-ui` | 0.9rem | 1.5 | Sans | Interface text, tables |
| `label` | 0.8rem | 1.4 | Sans 500 | Buttons, nav, form labels |
| `caption` | 0.75rem | 1.4 | Sans | Metadata |
| `code` | 0.85em | inherit | Mono | Control ids, citations, inline code |

Body prose is **serif**. This is the single biggest departure from the first build and the
main reason the site now reads as a document. Interface text stays sans so that chrome and
content are distinguishable at a glance.

## 6. Shape, border, elevation

- **Radius:** `2px` default, `4px` for larger containers, `999px` for status pills only.
  Nothing else is pill-shaped.
- **Border:** 1px hairline in `--border`. This is the primary separation device.
- **Shadow:** used only on `--surface-overlay` (dialogs, drawers). Never on cards.
- **Rules:** a 1px rule under an `h2` is the house pattern for sectioning prose. Side rules
  mark callouts and blockquotes.

## 7. Spacing and layout

4px base grid, matching Atlassian's spacing scale.

`--space-1: 4px` through `--space-12: 64px`, used via tokens only. No arbitrary pixel
values in components.

### App shell

```
┌──────────────────────────────────────────────────────────┐
│ Header: wordmark · search · theme · source               │  56px, sticky
├────────────┬─────────────────────────────┬───────────────┤
│            │                             │               │
│ Document   │  Content column             │  On this page │
│ navigation │  max 68ch for prose         │  (lg and up)  │
│ (rail)     │  full width for tables      │               │
│ 260px      │                             │  200px        │
│ sticky     │                             │  sticky       │
│            │                             │               │
└────────────┴─────────────────────────────┴───────────────┘
```

The **document navigation rail is permanent** at `lg` and above. It shows the whole
instrument: the shell sections, the 18 control families grouped under §5, the policy areas,
and the appendices, with the current location marked. Below `lg` it collapses into a drawer
opened from the header.

This is the principal fix for the first build. It is not optional chrome.

## 8. Components

### StatusFlag

The Westlaw-flag analogue, and the most important component on the site.

Fixed layout: a 3px vertical bar in the status hue, then the label in Plex Mono small caps.
Always the same position within its parent. Four variants, mapped to the status vocabulary
above. Carries a `title` with the full explanation including the zero-cycle end date.

### Marking

The policy's own enforcement markings, `[Existing]` and `[Priority 1]` through
`[Priority 4]`, rendered as pills. Authors write them as inline code exactly as the policy
prints them; the `satteri-markings` plugin converts them at build time, so new content gets
the treatment without anyone remembering a component.

Tone follows **meaning**, not the literal token:

| Printed | Pill | Why |
| --- | --- | --- |
| `[Existing]` | Filled dot, green | Predates modernisation, so sanctionable today |
| `[Priority 1]` | Filled dot, green | Sanctionable today |
| `[Priority 2–4]` alone | Hollow dot, slate | Zero-cycle, not yet sanctionable |
| `[Priority 2–4]` beside `[Existing]` | No dot, neutral | Reports the band only. `[Existing]` already carried the verdict, so colouring the number too would state it twice and contradict itself |

Filled, hollow and absent dots mean the pills survive greyscale, per §4.

The control register at `/reference` keeps its own compact `P2*` form. That is deliberate:
the register reproduces the **List of Priorities table's** notation, while modules reproduce
the **§5 body text's** notation. They are two different printings in the source, and §4's
"Where the policy contradicts itself" exists precisely because they sometimes disagree.
Collapsing them into one rendering would hide that.

### Cite

Inline, mid-sentence. Monospace, brass, underlined on hover. Renders `§4.1` and `p. 23` as
one unit where both are known. Resolves to the in-site viewer at `/source?page=N`, not to
le.fbi.gov. Marked `data-pagefind-ignore` so citations do not pollute search results.

### ControlId

`AC-2(5)`. Monospace, brass. Links to `/source?ref=AC-2` when the id resolves in
`locator.json`, and renders as a plain span when it does not, so a reference to a control
CJIS has not adopted still reads correctly. An enhancement resolves to its parent control's
page. The consistency is the point: a reader should recognise a control id without reading
it.

### Source viewer

`/source` renders the policy PDF with pdf.js, one page at a time, over a text layer so the
text stays selectable. It is addressable two ways:

- `?page=N` for a page
- `?ref=X` for a named destination: `§1.4`, `AC-2`, `Appendix A`, `Addendum 4.01`

The PDF has no outline and no named destinations, so the ref index is built from the
extracted text into `src/data/locator.json` (288 entries). The official copy stays linked
from the viewer header: self-hosting is for addressability, not to replace the authority.

### Callout

Side-ruled, not boxed. No rounded card, no icon chrome. Four types matching the status
vocabulary plus `source` for direct policy text. The type name appears as a small-caps sans
label, not uppercase monospace.

### NavRail

Hierarchical, collapsible groups, current item marked with a brass left rule and raised
surface. Shows a status flag per family so the enforcement picture is visible from the
navigation itself.

### Register

The replacement for the card grid. A ruled list where each row is: order number, title,
summary, status flag, page range. Scannable in a column, like a table of authorities.
Cards are reserved for genuinely card-shaped content, which on this site is almost nothing.

### Quiz

Unchanged in behaviour, restyled: numbered rows, hairline separation, status colours reused
for correct and incorrect so the vocabulary stays consistent.

## 9. Motion

Astro view transitions give a short cross-fade with a 6px rise. Durations: 110ms out, 180ms
in. Nothing animates on first paint.

Everything is wrapped in `prefers-reduced-motion`, including the `::view-transition-*`
pseudo-elements, which are not covered by a blanket transition override and must be
disabled explicitly.

## 10. Accessibility

- Visible focus ring on every interactive element, 2px brass with 2px offset.
- Skip link to main content.
- Navigation rail is a labelled `<nav>`; current page carries `aria-current="page"`.
- Status is never colour-alone.
- Search dialog traps focus and closes on Escape.
- Headings are a single `h1` then strictly nested.
- Tables use real `<th>` with scope, not styled divs.

## 11. Writing style

The design extends to the prose. These are enforced in review.

**No em dashes.** Use a comma, a colon, parentheses, or two sentences. Em dashes in body
copy are the clearest tell of machine-generated text and they undermine a document whose
entire value is being trustworthy.

En dashes are **correct and retained** in numeric ranges: `pp. 17–21`, `2024-10-01`. That is
typography, not an affectation.

The rule binds authored prose, not quotations. `src/data/` holds text extracted verbatim
from the policy, and Appendix A's definitions contain em dashes, so CI excludes it. Editing
a quotation to satisfy our own house style would be the wrong trade.

Also banned:
- Uppercase monospace micro-labels as section headers. Use a real heading.
- "Delve", "leverage", "robust", "seamless", "comprehensive".
- Hedging stacks: "it's worth noting that it may potentially".
- Rhetorical triples where two items would do.

Required:
- Cite the page for every factual claim about the policy.
- Name the trap. The most valuable sentence in any module is the one explaining what people
  get wrong.
- Say "sanctionable" where the policy says sanctionable. Do not soften it in the default
  view. Normal mode may gloss a term alongside, never replace it; see Reading modes.

## 12. Reading modes

Legal mode is the base render. Normal mode is **additive only**: it reveals glosses that
already sit in the DOM beside the policy's wording, and never replaces a term.

That constraint is the whole point. The moment "sanctionable" is swapped for "you will get
in trouble", a reader quotes the wrong word into an assessment response. Both labels ship in
the HTML and a class decides which is visible, which also means the two modes cannot drift
apart.

A first-time reader is **asked** rather than guessed at, because the right default depends on
whether they have met a federal security policy before. Dismissing the chooser settles on
Normal rather than leaving them unset and asked again on the next page.

What Normal mode may do:

- Spell an acronym out on first use.
- Add a plain label beside a status or marking: "Required now" beside "In force".
- Show the policy's own worked examples.
- Offer a jargon key for the six words that carry the most weight.
- Show a **plain summary** above the precise one, and **`<Plain>` glosses** after hard
  paragraphs.

### Normal mode opens short

A module in Normal mode is **one screen**: the plain summary, what the reader has to do,
and a button. Everything precise sits behind that button, unchanged.

This corrects a mistake in the first version of the mode. It was built additive-only, which
is right for **wording** and wrong for **volume**: Normal mode ended up showing *more* than
Legal mode, when a beginner needs less. A dense family page confronted a newcomer with
8,600px, 167 control ids and 50 citations before they had read a sentence.

Hiding apparatus is not the same as softening wording. Deferring a control-reference grid
behind a disclosure changes no words at all, so the rule still holds.

Legal mode is unaffected. It never shows the short view and never hides the detail.

The short view is made of exactly two authored fields, and both are kept free of the
apparatus. CI fails on a control id, a priority number, a marking name, a section mark or
the word "sanctionable" appearing in either, because any one of them defeats the mode.

### Normal mode carries no apparatus

An address into the document is useless to someone who has not opened it. "§3.2.2", "p. 27"
and "AC-2(5)" tell a newcomer only that there is something they have not read. So Normal
mode carries none of it: no breadcrumb, no section numbers or in-force tallies in the rail,
no citation chips, no reference table in the nav, no family code in the title, and no
reference-only column in a table.

Two rules decide how each case is handled, and the difference matters:

**Drop it when the sentence survives without it.** A citation is appended after a clause,
never carrying one, so hiding it leaves the prose whole. `verify` keeps that true by
rejecting a citation written inside brackets, which is the one shape that would strand
punctuation.

**Name it when the sentence does not.** A reference is routinely the subject: "tell AC-7
and AC-12 apart" collapses into nonsense if the ids are removed. These resolve to the
document's own name for the control instead, so the sentence stays whole and says what the
number stood for. Nothing is invented; both strings come from the source.

A section name is a heading, not a noun, so it is named as what it is. "§1.1 states the
purpose narrowly" would otherwise become "Purpose states the purpose narrowly"; it reads
"The Purpose section states the purpose narrowly". `reference-label.mjs` is the single
definition of this wording, shared with the layout, because the contents list has to
subtract the same string again.

An acronym is shown by its name, not beside it. "CJI (Criminal Justice Information)" asks
the reader to hold two labels for one thing and parse a bracket mid-sentence, so Normal
mode shows the expansion alone. The same applies to a badge the author wrote out,
"Criminal Justice Agencies (CJA)": Legal keeps the bracket, Normal drops it.

Three things are deliberately left alone:

- **Bare two-letter family codes in prose.** "IA" is the Interface Agency in one paragraph
  and the Identification and Authentication family in the next. No mechanical rule can tell
  them apart, and a wrong expansion states something false. Leaving a code is better.
- **`XX-1`.** A placeholder for the first control of every family. It names no real control,
  and substituting the shared name would produce "an Policy And Procedures control".
- **Page ranges inside narrative prose**, where the page numbers are the subject.

Legal mode is unaffected by any of this. Every one of these is a visibility switch over
markup both modes share, so the two can never drift; a build of the previous commit renders
character-for-character the same Legal text.

### The plain layer

Two components, and they are the only place on this site where a part of the policy is
explained in our words rather than the policy's.

`plainSummary` is a frontmatter field: three to five short sentences saying what this part
of the document is about, why it matters, and what goes wrong if it is skipped. It renders
**above** the precise summary in Normal mode, never instead of it.

`<Plain>` is a one or two sentence gloss placed **after** a hard paragraph, never before
and never replacing it. Use it sparingly. If every paragraph needs one, the paragraph is
the thing to fix.

Both obey the same rule as everything else here: **simplify the language, never the
substance.** Do not round a number, soften a deadline, or drop a condition to make a
sentence read more easily. A plain summary that is easier to read and slightly wrong is
worse than no plain summary.

What it may not do:

- Remove or rewrite the policy's wording.
- Paraphrase a requirement.
- Invent an example. The 12 worked examples are quoted from the policy, not written by us.

## 13. Sources

- [Atlassian Design System: Elevation](https://atlassian.design/foundations/elevation),
  for the surface-layering model and the rule against shadow-only depth in dark mode.
- [Atlassian Design System: Tokens](https://atlassian.design/components/tokens/all-tokens),
  for semantic token naming (`surface`, `text.subtle`, `border`) and the 4px spacing grid.
- [Material 3: Type scale tokens](https://m3.material.io/styles/typography/type-scale-tokens),
  for role-based type naming, the line-height ratios, and the inverse size-tracking
  relationship.
- [IBM Plex](https://www.ibm.com/plex/), typeface, OFL licensed, self-hosted.
