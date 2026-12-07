---
name: html-to-pdf-report
description: "Produce a PDF report from HTML (tables, charts, two languages) with stable page breaks, embedded fonts, vector or high-resolution charts and a deterministic build, for sending to people who will print or archive it. Use when the owner asks for \"a PDF with detailed charts\", converting a web report to PDF, or when charts are blurry or cut across pages."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: reports-data
---

# PDF reports from HTML with charts

Print CSS plus a headless browser gives reproducible PDFs; design for A4 from the start.

## When to use

- A report must be delivered as a PDF.

## Procedure

1. Create a print stylesheet: A4 page size and margins (`@page { size: A4; margin: 15mm }`), `break-inside: avoid` on charts and tables, explicit page breaks before sections.
2. Render charts as SVG or at 2x resolution; set fixed widths so layout does not depend on the screen.
3. Embed fonts locally (no web font CDN at render time).
4. Render with a headless browser (`page.pdf({ format: "A4", printBackground: true })`).
5. Add page numbers and a generated-at date in the footer.
6. Open the PDF and check every page break; compare page count between runs.

## Pitfalls

- Interactive-only features (zoom, hover) that do not exist in print; add static annotations.
- Very long tables without repeated headers (`thead { display: table-header-group }`).

## Verification

- PDF opens, page count stable, no chart split across pages, text selectable.

## Origin

Distilled from battery and generator test reports delivered as PDFs with charts to a service partner and a charter company.
