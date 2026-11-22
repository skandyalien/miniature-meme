# ICD-11 Explorer

A fast, offline-capable psychiatry reference: **WHO ICD-11 Chapter 06 (Mental, behavioural or
neurodevelopmental disorders, release 2026-01)** with WHO's descriptions, inclusions, exclusions and
coding notes, plus a **DSM-5-TR** tab. Entries in other ICD-11 chapters that Chapter 06 or the DSM tab
links to (sleep-wake disorders, gender incongruence, suicidal behaviour, tic disorders and so on) are
included so every link works.

By **SKÆNDY**.

## Features

- **Two tabs: ICD-11 and DSM-5-TR.** The DSM-5-TR tab lists every diagnostic chapter and diagnosis with the
  ICD-10-CM codes DSM-5-TR uses, notes on how each differs from ICD-11, and the matching WHO ICD-11 text
  alongside. DSM-5-TR criteria text is © American Psychiatric Association and is not included.
- **Light, dark or auto theme** button, and a three.js "liquid glass" background behind frosted panels
  (falls back to a static gradient offline or without WebGL).

- **Clickable code tree on the left**: every chapter → block → category → subcategory, expandable.
- **Search** by code (`6A20`, `F43.10`, `6A7`), by words, by abbreviations (`OCD`, `GAD`, `PTSD`, `BPD`,
  `MDD`) and by everyday terms (`depression`, `suicide`, `smoking`, `marijuana`). UK/US spellings and word
  forms (`schizophrenic`, `anorexic`, `obsession`) are matched too. Descriptions are searched as well.
- **Quick links** to every major section of Chapter 06, previous/next buttons on each entry, and
  "DSM-5-TR equivalent" links on ICD-11 pages.
- Codes cited in exclusions / coded-elsewhere lists are links; code ranges jump to their block.
- Breadcrumbs, subcategory lists, copy-code buttons, and a link to each entry in the official WHO browser.
- Works on phones (the code list becomes a slide-out drawer) and in light or dark mode.
- Each entry has its own link, e.g. `index.html#6A20` or `index.html#6A70-1` (dots become dashes).

## Run it

**Easiest:** download `ICD-11-Explorer.html` (one file under 1 MB with everything inside) and double-click it.
It works offline in any browser, on a computer or phone, and can be shared as a single file.
Rebuild it after changing the app with `python3 tools/build_single.py ICD-11-Explorer.html`.

Or use the folder version:

No server or install needed: open `icd11/index.html` in any browser (double-click works, because the
data ships as plain `.js` files). It can also be served by any static host.

## Rebuilding the data for a new ICD-11 release

1. From the release files listed at <https://icd.who.int/browse/latestrelease/mms/en> download
   `SimpleTabulation-ICD-11-MMS-en.zip` and `print-ICD-11-MMS-en.zip`, and unzip both.
2. `pdftotext -layout ICD-11-MMS-en.pdf mms.txt`
3. `python3 tools/build_data.py SimpleTabulation-ICD-11-MMS-en.txt mms.txt full_data 2026-01`
   (all 37,052 entries, one file per chapter)
4. `python3 tools/make_psych.py full_data data/dsm.js data/psych.js` (Chapter 06 plus linked entries)
5. `python3 tools/build_single.py ICD-11-Explorer.html`

## Scope and licence

ICD-11 © World Health Organization, licensed under
[CC BY-ND 3.0 IGO](https://creativecommons.org/licenses/by-nd/3.0/igo/). Text is reproduced without
modification (only PDF line breaks are joined), with ICD-11 codes and URIs kept. This app is not
endorsed by WHO.

The MMS gives each disorder's clinical description. For chapter 06, the detailed diagnostic
requirements (essential features, boundaries with normality and other disorders, course and severity
specifiers) are published separately by WHO as the *Clinical Descriptions and Diagnostic Requirements
for ICD-11 Mental, Behavioural or Neurodevelopmental Disorders* (CDDR, 2024), which this app does
not include.
