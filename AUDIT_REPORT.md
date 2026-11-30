# Audit Report — Online Converter

Repository: `https://codexvisual.github.io/online-converter/`
Last reviewed: 2026-11-29 — Latest local commit: Phase 7 (design & UX polish)

## Scope

Seven phases of hardening a static, client-side PDF/image toolkit: privacy, security,
functional correctness, Unicode fonts, routing/SEO/accessibility, cleanup/performance and design/UX.
All changes are vanilla JS with no framework or build step. Phases 1-6 were committed and pushed;
Phase 7 is the current work.

---

## What was fixed (grouped by phase)

### Phase 1 — Privacy and honest claims
- Translate PDF now requires explicit consent; extracted text is sent to a third-party
  translation service only after the user agrees. The PDF file itself is never uploaded.
- Translation cache moved to `sessionStorage` (tab-session only); obsolete localStorage
  entries are removed on startup.
- Privacy claims and badges corrected to match actual behaviour; the online-service badge
  appears on Translate only.
- `pdf-to-pdfa` kept its URL id but the UI is now “Prepare PDF for archiving”; the tool does
  not claim certified PDF/A output.
- Edit PDF shows an explicit warning before destructive edits.
- Footer placeholders and social `href="#"` links removed; demo authentication removed.

### Phase 2 — Security
- Redaction now uses ratio-based boxes so it works on scaled previews.
- User-provided HTML is sanitized with DOMPurify before insertion.
- Libraries self-hosted in `assets/vendor/` with pinned versions, CDN fallback and SRI.
- CSP added to `index.html`, generated tool pages and info pages (allows `'unsafe-inline'`
  only where existing inline scripts/styles require it).
- Strict `waitForCore()` error handling and clear messages when a library fails to load.
- Encrypted PDFs are detected and blocked with guidance to use Unlock PDF instead of
  silently failing.

### Phase 3 — Functional bugs
- Clean-URL helpers (`currentHash`, `siteBase`, `hashFromPath`) and `syncNavActive` fixed.
- `ocMeta()` rewritten with a safe attribute selector; all callers updated.
- Escape closes the cached preview overlay via `hidePreview()`.
- JPG/Scan → PDF contain/cover math corrected, canvas clipping for cover, EXIF orientation,
  duplicate initer removed.
- Rotate snaps to 90° and shows the snapped label; Organize writes rotation into saved PDFs.
- Resize pages actually scales/centres content with `embedPage`/`drawPage`.
- `parseRanges()` rejects invalid input; Extract/Remove pages dedupe and sort.
- PDF→Word resets its cache on a new file or page-range change.
- OCR uses original page size, JPEG ≥0.85, word bounding boxes for invisible text, keeps
  non-ASCII characters, correct progress denominator.
- Excel→PDF exports all sheets; Word/Excel→PDF warn the output is image-based.
- Sign: `signatureReady` flag, pointer coordinate scaling, undo/redo preview updates.
- Compare: word-level LCS diff with added/removed highlights.
- Compress “Recommended” keeps text/vectors; “Extreme” explicitly flattens pages.
- Canvas render area clamped to ~16 MP; dropzones keyboard-accessible and reject wrong file
  types with a toast.

### Phase 4 — Non-Latin text
- Self-hosted `@pdf-lib/fontkit` 1.1.1 + `regenerator-runtime`, with CDN fallback and SRI.
- Subsetted Noto Sans Bengali / Devanagari / Arabic in `assets/fonts/` (Latin retained for
  mixed text).
- `embedUnicodeFont()` detects Unicode ranges, registers fontkit, embeds with `subset:true`,
  caches bytes, and falls back to Helvetica for plain Latin.
- Applied to Edit PDF, Watermark, Header & Footer, Page numbers, Batch watermark and OCR’s
  invisible text layer.
- Translate → PDF now embeds real, selectable text with RTL alignment instead of rasterizing
  through system fonts.

### Phase 5 — Routing, SEO and accessibility
- Footer links changed to real clean URLs; static `features/`, `faq/`, `pricing/` pages added;
  missing `INFO` keys (`features`, `about`, `security`, `privacy-policy`, `cookies`) added.
- `404.html` redirects unknown clean URLs into the SPA with base-path handling for both
  GitHub Pages (`/online-converter/`) and a domain root.
- `sitemap.xml` regenerated with all tool and info URLs; `robots.txt` points to it.
- 1200×630 `og-image.png`; `og:image`, `twitter:image` and `twitter:card summary_large_image`
  wired into SPA and generated pages.
- `syncMeta()` updates canonical on every route, sets `og:title` equal to `document.title`,
  and injects/removes `BreadcrumbList` + `FAQPage` JSON-LD per route. Unique how-to text on
  tool pages (SPA and static).
- `lang`/`dir` handling verified (`setLang('ar')` → `dir="rtl"`); menu `aria-label` removed;
  Ctrl+K focuses a visible search or opens the apps menu / navigates home.
- Empty `.ad-slot` removed from all pages.
- Tool names/descriptions for all 66 tools and 67 static status messages localized through
  `t()`/i18n.js for English and Bangla.

### Phase 6 — Cleanup and performance
- Removed the four heavy `async` script tags from the home page. `PDFLib`, `pdfjsLib`,
  `JSZip` and `saveAs` are now in `LIB_URLS`/`LIB_SRI` and load via `ensureLib()` — none are
  requested on the home page.
- `waitForCore()` now loads missing core libraries through `ensureLib()`; pdf.js worker path
  is set after lazy load; tool pages preload core libraries when opened (never on home).
- `sw.js` caches the full app shell plus self-hosted vendor JS, fonts and the OG image
  (71 entries; cross-origin CDN precaching removed because it blocked activation); cache bumped to `oc-shell-v57`. Offline navigation falls back to `index.html`.
- Organize PDF renders page thumbnails lazily with `IntersectionObserver` instead of all
  pages upfront; thumbnails are cached and re-used after reorder.
- `README.md` expanded with features, screenshots, privacy note (including the Translate
  exception), local dev and deploy guide; `LICENSE` (MIT) added; three real screenshots in
  `docs/screenshots/`.
- `.github/workflows/ci.yml` runs Lighthouse CI on `/`, `/tools/merge/` and `/studio/`, plus
  a lychee HTML link checker.
- `build.js` now reads its SEO config from `seo/tools-config.json` inside the repo instead of
  an absolute temp path, so `node build.js` works on any machine.

### Phase 7 — Design and UX polish
- All Tools directory rebuilt: every card now has a real icon, name and one-line description;
  links point to `tools/<slug>/` so all 66 cards resolve to real clean-URL pages instead of 404.
- A shared, CSS-only static header (brand, primary links, Studio CTA) and consistent footer
  were added to the 66 generated tool pages and the 11 hand-written info pages; the duplicate
  breadcrumb on generated tool pages was removed.
- Mobile header fixed: the collapsed apps menu no longer occupies flex width, so the menu
  button, theme toggle and apps button no longer overlap at 390 px. The apps popup now opens
  as a 340 px panel inside the viewport and is hidden from tab order when closed.
- Five icon names absent from the self-hosted Font Awesome subset were replaced with
  available equivalents (search result arrow, Export JSON, Browse all tools, Studio Grid,
  Toggle tools/properties); no blank icon buttons remain.
- Hero description no longer repeats the H1 (English and Bangla); the Studio CTA subtext is
  hidden on small screens so the label does not wrap awkwardly.
- Back-to-top button got its missing base CSS (40×40, visible, correctly positioned).
- Tool route and clean-URL helpers now ignore query strings in the hash, so shared links such
  as `#/tool/image-resize?t=...` still render the correct tool and canonical URL.
- Removed a duplicate `features` key in `INFO` (dead code shadowed by the later definition).
- Added a **Magic wand** method to Remove background: click any background colour in the preview and only that connected area is erased (tolerance/feather apply); the AI cutout stays the default and the plain-background flood fill is still available.
- Fixed the header **PDF tools → Search tools** box: tiles are now looked up by `data-tool-id`, so typing filters the menu instead of leaving all 66 tiles visible; a “No matching tools” hint appears when nothing matches.
- Remove background now processes images **automatically on upload** (button remains for re-running). The default method is an on-device U^2-Net-p cutout using a self-hosted 4.7 MB Apache-2.0 ONNX model (no upload); a border-connected flood fill remains as an offline fallback and as a selectable fast mode for plain backgrounds.
- `sw.js` cache bumped to `oc-shell-v78`; viewport, a11y and console audits show no duplicate
  IDs, unlabeled buttons, missing alt text or horizontal overflow.

---

## What was skipped and why

| Item | Phase | Reason |
|---|---|---|
| “AI” wording in Summarize | 3 | No AI wording existed in TOOLS/config/i18n; nothing to remove. |
| PPT→PDF warning | 3 | Already implemented in Phase 2 (`info` status about layout loss). |
| OCR Unicode font embedding | 3 | Deferred to Phase 4 by design; completed there. |
| PPT→PDF fallback Unicode fonts | 4 | Out of Phase 4 scope; fallback still uses StandardFonts for slide text. |
| Chinese/Japanese/Tamil/Telugu etc. embedded fonts | 4 | Only Bengali, Devanagari and Arabic were requested; other languages fall back to Helvetica. |
| hreflang tags | 5 | Language is stored in `localStorage`, not a URL; per-language hreflang would be misleading. `lang`/`dir` handling was used instead. |
| Option labels inside every tool initer | 5 | Dozens of independent initers; central `t()` wrapping was not safe. Tool names/descriptions and static statuses are localized; dynamic count fragments remain English templates. |
| Web Worker for OCR / big renders | 6 | pdf.js and Tesseract already use their own workers; the other libraries are UMD bundles that cannot be moved into a worker without a bundler, which the project deliberately avoids. Risk exceeded benefit. |
| ORT WASM files (≈44 MB) in precache | 6 | Would make the offline install impractically large. Both ONNX models and the WASM runtime are self-hosted and cached by the service worker on first use. |
| Real AdSense publisher ID | All | User will add manually; no ad-slot is rendered until ads are intentionally implemented. |

---

## Phase 8 — tool usability pass

- Image tools: the upload box now says “Drop your images here”, supports adding more files
  without replacing the current selection, and shows a count/total size with per-file Remove
  and Clear all. Adding or changing files clears a stale download link.
- Image Compress now honours Target size, keeps the original file type when “Keep original”
  is selected, and no longer mislabels PNG/WebP output as JPG. Crop, Blur, Rotate and Watermark
  also write the file extension that matches the chosen output format.
- Image to JPG: “Transparent background” was renamed “Background colour (fills transparency)”.
- Upscale Image: the Real-ESRGAN model is now self-hosted (`realesr-general-x4v3.onnx`, BSD-3-Clause)
  instead of fetched from Hugging Face at runtime; the option no longer promises a download.
- Split PDF: only the fields relevant to the selected mode are shown, and the PDF page count is
  displayed after upload. Compress PDF: the duplicate “Less” level was removed, extreme-only
  fields are hidden until selected, and a warning explains that text becomes non-selectable.

## Phase 9 — one-by-one tool improvements

- **Extract pages / Remove pages**: added a visual page picker (rendered thumbnails, click to
  toggle, All / None, live selected count). The range field stays as an alternative and both
  stay in sync. Previews are capped at 60 pages for large PDFs.
- **Merge PDF**: added a file count + total size summary, an “add one more file” hint for a
  single selection, and a Clear all button that also drops the stale download.
- **Image to Base64**: clicking the output selects it; clipboard failure now selects the text
  and tells the user to press Ctrl+C instead of claiming success.
- **Image Color Picker**: fixed the readout not updating (it looked inside the result panel
  instead of the options), added a Copy button for the sampled hex value.
- **SVG Optimizer**: the minifier no longer collapses whitespace inside text nodes, the hint
  now describes what it actually removes, and a before/after size table is shown.

## Phase 10 — PDF/GIF usability pass

- **Rotate PDF**: a PDF now opens with a visible 90° rotation in the preview, so the action
  button works immediately instead of failing with “choose an angle first”.
- **PDF to JPG/PNG**: added an output preview with page number, pixel dimensions and estimated
  size; the quality field is hidden in PNG mode and the button label follows the chosen format.
  A single-page export is named after the actual page (e.g. `page_2.png`).
- **PDF→image stability**: the live preview and the final conversion now share one pdf.js document per file, avoiding a race where two workers could leave the action hanging.
- **GIF conversion**: gifenc is now self-hosted (`gifenc.esm.js`), with the CDN copy kept only
  as a fallback; animated GIF creation works offline after the app shell is cached.

## Phase 11 — utility tool polish

- Shared utility shell: all utility tools now show a file count/total size, support adding more
  files (with deduplication), have a Clear button, and drop a stale download when the selection
  changes.
- Image to Base64: shows the text size estimate and offers “Save as .txt”.
- Metadata Viewer: added a “Copy summary” button.
- Favicon Generator and Contact Sheet: added a live preview in the result area; the favicon
  preview follows the chosen background colour.
- Image Border: added a PNG/WebP output format option so transparency is preserved.

## Phase 12 — Redact / OCR / Translate

- **Redact PDF**: “Find” now marks matching text on **all pages**, jumps to the first match and
  avoids duplicate marks when run again; the “no matches” message no longer has a stray prefix.
- **OCR PDF** and **Translate PDF**: stale extracted-text previews are cleared when a new file is
  chosen, and pdf.js documents are released after processing. OCR’s loading message is no longer
  styled as a success.

## Phase 13 — Protect / Unlock / Compare

- **Protect PDF**: added a Confirm password field with mismatch validation and a show/hide
  toggle for both password fields; the strength meter now reports “Strong” for a good password.
- **Unlock PDF**: added a show/hide toggle for the password.
- **Compare PDF**: both file slots now accept drag-and-drop, have a Clear button, clear stale
  results when a file changes, and release pdf.js documents after comparison.

## Phase 14 — Sign / PDF Forms

- **Sign PDF**: added a “Clear signature” button that works in all three modes (draw, type,
  upload), and typed signatures now use the chosen colour instead of a hard-coded blue.
- **PDF Forms**: dropdown and radio-group fields are rendered as `<select>` elements and saved
  through `select()` instead of being treated as plain text; field appearance updates are
  requested before saving.

- **PDF to JPG/PNG** now shares a single pdf.js document between the live preview and conversion, preventing intermittent hangs when converting immediately after upload.
- **PDF to JPG/PNG** now shares a single pdf.js document between the live preview and conversion, preventing intermittent hangs when converting immediately after upload.
## Phase 15 — Bangla UI strings / mobile check

- Added a small English→Bangla UI map (`tt()` in `i18n.js`) for the labels and status messages
  introduced in the recent tool passes (dropzone, Clear buttons, password fields, page picker,
  signature, clipboard fallbacks, etc.). `setStatus()` translates these automatically; tool
  names/descriptions keep using the existing `t()` dictionary.
- Verified at 390×844: home and the image-compress, merge, redact, protect, compare and
  extract-pages pages have no horizontal overflow.

## Phase 16 — conversion tools / consent / upscale

- **JPG to PDF**: added a file count/total-size summary and a Clear all button; verified two
  images produce a two-page PDF.
- **Word / PowerPoint / Excel / HTML to PDF**: added an upfront note that pages are rendered as
  images and text will not be selectable, instead of revealing it only after conversion.
- **Prepare for archiving**: in flatten mode the output pages now keep the original PDF page
  dimensions instead of the scaled render dimensions.
- **Translate PDF**: the consent dialog now closes on Escape, traps Tab focus and shows an
  in-page “consent granted” note; the copy button has a clipboard fallback.
- **Upscale Image**: AI source cap raised from 384 px to 512 px for sharper results, with an
  honest note when very large images are downscaled.

All 10 requested conversion tools were checked at 390×844: no horizontal overflow, button and
file input present, 0 console errors.

## Phase 17 — batch / repair / summarize / text exports

- **Batch process**: rotation and watermark fields now appear only for the operations that use
  them, and a Clear all button drops the selection and any stale download.
- **Repair PDF**: the render-scale field is hidden in structure-only mode, and rebuilt pages keep
  the original page size instead of the scaled render size.
- **Summarize PDF**: the preview label now states that extracted text is shown first and the
  summary replaces it afterwards.
- **PDF to HTML / Markdown**: scanned PDFs with no extractable text now get an explicit “use OCR”
  error instead of an empty file.

All four groups verified at 390×844 with 0 console errors.

## Phase 18 — remaining PDF tools

- **Watermark PDF**: opacity `0` and rotation `0` are now respected instead of falling back to the
  defaults (0.3 / 45°).
- **Header & footer**: empty input is rejected up front, and a hint explains the `{n}` / `{total}`
  placeholders. Verified output text contains `Doc 1/2` and `Page 1`.
- **Page numbers**: Roman numerals now work up to 99 (11 → `XI`) instead of stopping at X.
- Checked 11 remaining tools at 390×844 — no horizontal overflow, all action buttons present.

## Phase 19 — AI tensor layout and translation failures

- **Remove background (AI)**: the U²-Net input tensor was filled interleaved (HWC) while the
  tensor was declared NCHW, so the model received scrambled colour planes and produced a
  near-random mask. The input is now written as three planar channels. A red circle on white
  gives alpha 255 at the centre and 0 at all four corners.
- **Upscale (AI / Real-ESRGAN)**: the same interleaved-vs-planar bug affected every tile. Fixed;
  a 96×72 red/blue test upscaled to 192×144 keeps both colours and the white patch
  (231,51,46 / 30,58,137 / 255,255,255).
- **Translate PDF**: an unreachable endpoint (offline/CORS) no longer leaves the original text in
  the output box presented as a translation. The output is cleared and a clear error is shown;
  partial failures are reported as an info message. Verified with a simulated network failure and
  a real Bengali translation.
- **PDF to PowerPoint**: editable-slide output now reports success instead of info.
- New Bangla strings cover the translation and text-export messages.
- All 66 tools checked at 390×844: no horizontal overflow, all primary buttons reachable,
  0 console errors.

## Phase 20 — footer refresh

- Fixed a long-standing layout bug: the footer grid was declared with six columns for four
  sections, leaving a third of the row empty. It now uses four columns on desktop, two on
  tablets and one/two on phones.
- The brand row now has three honest trust chips (100% free, No sign-up, Runs in your browser)
  and a primary "Browse all 66 tools" call to action.
- Added a "Report a problem" link, a GitHub source link and kept the language picker in a tidy
  bottom bar. Fixed the language picker's white-on-white text in light mode.
- Footer headings/links now include Image Studio, Split PDF and all image tools entry points.
- The footer is generated once from `index.html` and reused by all 66 tool pages and the tools
  hub, so it can no longer drift between pages.
- New footer strings are translated in all five languages and keep their icons when the language
  changes. Checked in light/dark mode at 1440px and 390px — no horizontal overflow.
- GitHub source link/icon removed from the footer on request; the rest of the bottom bar is unchanged.
- Feedback dialog: the technical details block (tool, page, email, user agent, last error) is now
  hidden in the UI but is still included in the emailed and copied report.

## Phase 21 — PDF to Word fixes

- **Scanned PDFs were misdetected as text PDFs**: the internal `--- Page N ---` markers were
  counted as extracted text. Detection now looks at actual text lines. Empty PDFs get a clear
  “looks scanned — use OCR PDF, or choose pages as images” error with an OCR shortcut.
- **New output option**: `DOCX — pages as images (scans; text not editable)` renders every selected
  page to a PNG and embeds it in the Word file. Verified the DOCX contains `word/media/*.png`.
- **No silent format downgrade**: if the Word library cannot load, the tool now reports the error
  instead of quietly handing out a `.txt` file.
- **Table detection fixed**: "Smart" layout searched for double spaces that `extractLines()` had
  already collapsed, so tables were never created. It now groups text items by their original x
  positions; a test table produced a real `<w:tbl>` in the DOCX.
- New Bangla strings cover the scan, library and image-mode messages.
- Verified at 390×844: text PDF → DOCX with table, scanned PDF → image DOCX, TXT/MD on a scan →
  clear error, 0 console errors.

## Phase 22 — PDF to Word reading order and text fidelity

- **Kerning-split runs**: pdf.js can emit one word as several runs. Runs now join without a space
  unless the physical gap is a real word space; "Super" + "cali" + "fragilistic" becomes one
  word while normal spacing is kept.
- **Column-aware reading order**: a vertical-gutter detector splits a page into columns (up to
  three levels deep), so a left column is read before the right one. Full-width titles and a
  spanning caption stay at their vertical position; short table cells are not mistaken for a
  column because a real text column must wrap close to its edge.
- **Paragraph flow**: wrapped lines merge into one Word paragraph, guarded by font size, vertical
  gap and line width. Soft hyphenation joins words ("docu-" + "ment" → "document") while common
  compound heads keep their hyphen ("well-" + "known" → "well-known"). Preserve mode keeps every
  visual line.
- **Text fidelity**: presentation ligatures, soft/zero-width characters and stray whitespace are
  normalised so the result can be searched in Word.
- **Tables**: detected from the original x positions and row adjacency; a 30-row table is emitted
  in full with no truncation.
- **Images mode**: scanned pages use JPEG (much smaller file), pages with real text stay PNG.
  A 100-page guard prevents the browser running out of memory. Page breaks appear only between
  pages, never after the last one.
- **Race and lifecycle**: changing the file or page range invalidates an in-flight extraction and
  the pdf.js document is destroyed after reading. Invalid ranges give an actionable message.
- Tests: 18 conversion scenarios in headless Edge, then 22 assertions over the generated
  DOCX/TXT/MD files (paragraph order, table contents, page-break counts, embedded media),
  0 exceptions. All 66 tools were re-smoked and checked at 390×844: no issues, no exceptions,
  no console errors.

## Phase 23 — PDF to PowerPoint fixes

- **"Match PDF page" now works in both modes**: slide size comes from the first selected page;
  a differently sized page is fitted and centred instead of being stretched to a default slide.
- **Fixed aspect ratios fit the whole page**: text and page images use one uniform scale with
  letterboxing, so nothing falls outside a 16:9 or 4:3 slide.
- **Editable text is no longer one box per pdf.js run**: runs are grouped into visual lines, so
  kerning-split words stay one box and a wide gap (a second column or table cell) creates a
  separate box at the right position. Bold/italic are preserved.
- **Scanned PDFs are no longer reported as successful empty decks**: text mode shows a clear error
  with a one-click "Use page images" shortcut. When only some pages are scans, the readable slides
  are kept and the status states how many pages had no text.
- **Lifecycle**: encrypted PDFs get the Unlock hint, a missing library is reported instead of a
  silent failure, the button is locked during conversion (no double downloads), and pdf.js is
  destroyed when finished.
- New Bangla strings cover the scan message, the shortcut and the library error.
- Tests: 14 conversion scenarios in headless Edge plus hint, double-click and language checks;
  28 assertions over the generated PPTX (slide size/count, text box positions and bounds, image
  counts), 0 exceptions. All 66 tools and the 390 px check were re-run.

## Phase 24 — Translate PDF fixes

- **Encrypted PDFs** now show the Unlock PDF hint instead of a misleading “damaged file” message.
- **Text extraction uses gap-aware joining**, so kerning-split runs (“Super” + “cali” + “fragilistic”) no longer become separate words with stray spaces in the translated input.
- **pdf.js document is destroyed in a `finally` block**; previously an error mid-extraction leaked it.
- **PDF output is honest about script support**: languages without a bundled Unicode font (Chinese, Japanese, Korean, Thai, etc.) now raise a clear error (“PDF output is not available for this language…”) instead of producing a PDF with missing glyphs. Bengali, Devanagari and Arabic remain fully supported; other languages can still be downloaded as DOCX/HTML/TXT.
- New Bangla string for the PDF-output limitation.
- Verified end-to-end: English→Bengali and English→Arabic (including RTL PDF), same-language pass-through, long-text chunking, all four download formats, 0 exceptions.

## Remaining risks

- **PDF to PowerPoint text mode** is an approximation: text boxes follow the original positions
  but fonts are substituted with Arial and complex layouts (rotated text, overlapping shapes,
  tables) are not reproduced. Use **Page images** for the exact appearance.
- **PDF to Word reading order** is heuristic (gutters and x positions). Overlapping text,
  rotated text and multi-column tables with wrapped cells may still come out in a different
  order; **Preserve layout** keeps the original visual line order as a fallback.
- **Remove background / Upscale** use ONNX Runtime Web. The WASM backend needs `'wasm-unsafe-eval'` in CSP and ~11-21 MB of WASM assets on first use; both models are self-hosted. If the U²-Net model fails, Remove background falls back to the local flood fill; if Real-ESRGAN fails, Upscale falls back to balanced resampling.
- **Translate PDF PDF output** supports Bengali, Hindi and Arabic only (bundled fonts). Other scripts download as DOCX/HTML/TXT. Google/MyMemory endpoints depend on third-party availability and CORS.
  Consent is enforced, but availability is outside our control.
- **Offline** covers the app shell, UI and most libraries. OCR language data is fetched on
  first use; ONNX models/WASM are self-hosted and cached after first use, so later offline runs
  work.
- **Complex script shaping**: Bengali conjuncts and Arabic ligatures are embedded with basic
  shaping. Automated extraction showed one stray control character in a Bengali word;
  visual correctness in a real PDF viewer still needs review.
- **Image-based conversions** (Word/Excel→PDF, PPT→PDF) lose selectable text or layout;
  the UI warns, but output quality depends on the source document.
- **`Prepare PDF for archiving`** is not certified PDF/A — do not present it as such.
- **Redaction** has an explicit overlay-only mode; permanent removal requires Flatten. Users
  must choose the right mode for sensitive data.
- **Encrypted PDFs** are detected and refused with guidance; there is no in-app password entry.
- **Very large files** are constrained by device memory; no server-side processing exists.
- **CDN fallback** works with SRI, but if both self-hosted and CDN copies fail, the affected
  tool shows an error rather than silently producing wrong output.
- **Lighthouse/link-check workflow** has not yet run on GitHub; it will only be validated after
  the commits are pushed.

---

## Manual test checklist

### Test fixtures to prepare

- `sample.pdf` — 3 pages of selectable text (headings, table, image, footer).
- `mixed.pdf` — 4 pages with **mixed page sizes** (A4 portrait, US Letter, A5 portrait,
  A4 landscape) and rotations.
- `encrypted.pdf` — PDF protected with a known user password.
- `scanned.pdf` — image-only pages (no text layer), including one blank page.
- `bangla.pdf` — PDF containing Bangla text (or use Page numbers/Watermark with a Bengali
  string).
- `sample.jpg`, `sample.png`, `sample.webp`, `sample.gif` — photos/graphics, one with EXIF.
- `doc.docx`, `sheet.xlsx`, `deck.pptx`, `page.html` — Office/HTML fixtures.
- A deliberately truncated/corrupt copy of `sample.pdf` for Repair.

Use `sample.pdf` + `sample.jpg` for every tool below unless another fixture is specified.

### PDF tools (1–44)

| # | Tool | Expected result |
|---|---|---|
| 1 | `merge` | Merge PDF | Add two PDFs → Merge → merged.pdf opens and has all pages in order |
| 2 | `split` | Split PDF | Add one PDF → Split (every 1 page) → ZIP has one PDF per page |
| 3 | `compress` | Compress PDF | Add sample.pdf → Compress (Recommended and Extreme) → smaller or honestly kept original |
| 4 | `batch` | Batch process | Add several PDFs → Compress/rotate/watermark → ZIP with all outputs |
| 5 | `pdf-to-word` | PDF to Word | Add sample.pdf → DOCX opens in Word, text and page count preserved |
| 6 | `pdf-to-excel` | PDF to Excel | Add sample.pdf → XLSX opens, text lands in cells |
| 7 | `pdf-to-ppt` | PDF to PowerPoint | Add sample.pdf → PPTX opens, slide text present (layout not preserved) |
| 8 | `pdf-to-jpg` | PDF to JPG | Add sample.pdf → ZIP has one JPG per page |
| 9 | `pdf-to-pdfa` | Prepare PDF for archiving | Add sample.pdf → cleaned PDF; status must not claim certification |
| 10 | `pdf-to-html` | PDF to HTML | Add sample.pdf → HTML opens with page text |
| 11 | `word-to-pdf` | Word to PDF | Add DOCX → PDF opens; warning about image-based output shown |
| 12 | `excel-to-pdf` | Excel to PDF | Add XLSX → PDF opens; all sheets exported; image-based warning shown |
| 13 | `ppt-to-pdf` | PowerPoint to PDF | Add PPTX → PDF has slide text only; layout warning shown |
| 14 | `jpg-to-pdf` | JPG to PDF | Add JPG/PNG/WebP → PDF page fits image, no crop or stretch |
| 15 | `html-to-pdf` | HTML to PDF | Add HTML file → PDF opens with rendered text |
| 16 | `scan-to-pdf` | Scan to PDF | Add scanned image(s) → PDF opens in chosen order |
| 17 | `edit` | Edit PDF | Add sample.pdf → edit/add/delete text, save; original kept locally |
| 18 | `rotate` | Rotate PDF | Add sample.pdf → choose 90° → output rotated; mixed.pdf too |
| 19 | `page-numbers` | Page numbers | Add sample.pdf → numbers on chosen pages; try Bengali prefix |
| 20 | `watermark` | Watermark | Add sample.pdf → text/image watermark; try Bangla text |
| 21 | `crop` | Crop PDF | Add sample.pdf → drag crop box → cropped PDF |
| 22 | `sign` | Sign PDF | Add sample.pdf → draw signature → undo/redo → place → save |
| 23 | `unlock` | Unlock PDF | Add encrypted.pdf → enter password → unlocked PDF |
| 24 | `protect` | Protect PDF | Add sample.pdf → set password/open password → reopen in a viewer |
| 25 | `organize` | Organize PDF | Add mixed.pdf → thumbnails appear lazily on scroll → reorder/rotate/delete → save |
| 26 | `repair` | Repair PDF | Add a damaged/truncated PDF copy → repair → recovered PDF |
| 27 | `compare` | Compare PDF | Add sample.pdf and an edited copy → diff view highlights changed words |
| 28 | `metadata` | PDF Metadata | Add sample.pdf → view/edit title/author/keywords → save |
| 29 | `flatten` | Flatten PDF | Add a PDF with form fields/annotations → flatten → fields no longer editable |
| 30 | `grayscale` | PDF to Grayscale | Add sample.jpg and sample.pdf → grayscale output |
| 31 | `pdf-to-text` | PDF to Text | Add sample.pdf → extracted text matches visible text |
| 32 | `pdf-to-csv` | PDF to CSV | Add sample.pdf → CSV rows contain extracted text |
| 33 | `add-blank` | Add blank pages | Add sample.pdf → insert blank pages at chosen positions |
| 34 | `remove-blank` | Remove blank pages | Add scanned.pdf with a blank page → blank removed, others kept |
| 35 | `resize-pages` | Resize pages | Add mixed.pdf → resize to A4 → all pages A4, content scaled/centred |
| 36 | `header-footer` | Header & footer | Add sample.pdf → header/footer on selected pages; try Arabic text |
| 37 | `remove-pages` | Remove pages | Add sample.pdf → enter "2,4" → those pages removed |
| 38 | `extract-pages` | Extract pages | Add mixed.pdf → enter "1,3" → new PDF has only those pages |
| 39 | `summarize` | PDF Summarize | Add a text PDF → summary returned; scan PDF tells you to use OCR |
| 40 | `translate` | Translate PDF | Add sample.pdf → consent → translated TXT/DOCX/PDF; verify nothing sent before consent |
| 41 | `ocr` | OCR PDF | Add scanned.pdf → OCR text layer selectable; Bengali/Arabic where supported |
| 42 | `pdf-to-markdown` | PDF to Markdown | Add sample.pdf → Markdown with headings and text |
| 43 | `redact` | Redact PDF | Add sample.pdf → draw boxes → Flatten for permanent removal; verify text is gone |
| 44 | `pdf-forms` | PDF Forms | Add a fillable PDF → fill fields → save flattened values |

### Image tools (45–66)

| # | Tool | Expected result |
|---|---|---|
| 45 | `image-compress` | Compress IMAGE | Add sample.jpg and sample.png → compressed outputs visibly similar |
| 46 | `image-resize` | Resizer | Add sample.jpg → resize by % and by pixels → correct dimensions |
| 47 | `image-crop` | Crop IMAGE | Add sample.jpg → drag crop box → cropped image |
| 48 | `image-to-jpg` | Convert to JPG | Add sample.webp/gif/png → JPG output |
| 49 | `jpg-to-image` | Convert from JPG | Add sample.jpg → PNG and animated GIF outputs |
| 50 | `photo-editor` | Photo editor | Add sample.jpg → filter/text/frame/sticker → edited JPG |
| 51 | `image-upscale` | Upscale Image | Add a small JPG → upscaled PNG (allow model download on first use) |
| 52 | `remove-bg` | Remove background | Add a plain-background image → transparent PNG |
| 53 | `image-watermark` | Watermark IMAGE | Add sample.jpg → text/image watermark with opacity |
| 54 | `meme-generator` | Meme generator | Add sample.jpg → top/bottom captions → meme JPG |
| 55 | `image-rotate` | Rotate IMAGE | Add several images → rotate 90/180/270 → correct orientation |
| 56 | `html-to-image` | HTML to IMAGE | Add HTML snippet → JPG/PNG/SVG output |
| 57 | `blur-face` | Blur face | Add a photo → blur a face or plate → region hidden |
| 58 | `image-base64` | Image to Base64 | Add sample.jpg → Base64 data URL copied |
| 59 | `base64-image` | Base64 to Image | Paste a Base64 data URL → downloadable image |
| 60 | `image-color-picker` | Image Color Picker | Add sample.jpg → pick a colour → exact hex shown |
| 61 | `image-metadata` | Metadata Viewer | Add a photo with EXIF → details shown → stripped copy downloaded |
| 62 | `svg-optimizer` | SVG Optimizer | Add an SVG with comments → smaller SVG, same rendering |
| 63 | `image-format-detector` | Format Detector | Rename a JPG to .png → detector reports real format |
| 64 | `image-border` | Image Border | Add sample.jpg → border/padding/radius preview and export |
| 65 | `image-favicon` | Favicon Generator | Add sample.jpg → favicon PNG sizes in ZIP |
| 66 | `image-contact-sheet` | Contact Sheet | Add several images → labelled contact sheet |

### Cross-cutting checks

- [ ] Home page: no `pdf-lib`, `pdf.min`, `jszip` or `FileSaver` request in DevTools Network.
- [ ] Open a PDF tool: core libraries load; a conversion completes.
- [ ] Offline: after one online visit, reload with network disabled and complete a merge.
- [ ] Organize with a 30-page PDF: only visible thumbnails render; scrolling renders more.
- [ ] Language: switch to Bangla, verify tool names/statuses; switch to Arabic, verify `dir="rtl"`.
- [ ] Ctrl+K on a tool page focuses search; on home it focuses the hero search.
- [ ] Footer links open real clean-URL pages; an unknown URL redirects to the SPA.
- [ ] Page source: `title` equals `og:title`; canonical matches the current route; JSON-LD
      present on tool pages only.
- [ ] Encrypted PDF is refused with the Unlock PDF hint in every tool that accepts PDFs.
- [ ] No file content appears in the browser console or network log (except Translate text
      after consent).


### Added in Phase 7

- [ ] Home → header **PDF tools** search: type `merge` → only matching tools remain; clear
      restores all 66; a nonsense query shows “No matching tools”.
- [ ] `/tools/` directory: all 66 cards show icon, name and description and open real clean-URL
      tool pages (no 404).
- [ ] Mobile 390 px: header menu, theme and apps buttons do not overlap; apps popup opens inside
      the viewport and closes on Escape.
- [ ] Remove background: upload a portrait → AI cutout runs automatically; switch Method to
      **Magic wand**, click a background area → only that connected colour region disappears;
      choose **Fast** for a plain-background photo. Output is a transparent PNG.
