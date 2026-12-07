---
name: readonly-pdf-drawing-analysis
description: "Analyse large technical drawings or manuals in PDF (hundreds of pages of electrical schematics, wiring diagrams) without modifying or copying the source, combining text extraction with rendering pages to images, and citing page numbers. Use when asked to \"analyse the electrical drawing\", find components or connections in a schematic PDF, or compare several revisions, especially when the files are confidential."
license: MIT
metadata:
  origin: Dremaus
  source: chat-history
  domain: reports-data
---

# Read-only analysis of large technical PDFs

Text search finds candidates; rendered pages confirm them; every fact carries a page number.

## When to use

- Answers must come from a long PDF of drawings.
- The owner says the files are read-only and must not leave the machine.

## Procedure

1. Work in a scratch folder; never write next to the source PDFs and never `chdir` into their folder in scripts.
2. Extract text per page (PyMuPDF `page.get_text("words")`) into the scratch folder and build an index of tags and page numbers.
3. Render candidate pages to PNG (`page.get_pixmap(dpi=150)`) and read them visually; drawings often have labels as vectors, not text.
4. Use geometry (words on the same row, bounding boxes) rather than line order; text order differs between library versions.
5. Record each fact with file, revision and page; mark what the drawing does not show.
6. After finishing, check that the source folder has no new files.

## Pitfalls

- A helper that writes output files into the PDF folder (breaks read-only).
- Assuming the latest revision without checking the revision mark in the title block.
- Copying the PDF into a repository or uploading it.

## Verification

- Source folder file list and timestamps unchanged.
- Every answer line has a page reference or is marked as not in the documentation.

## Origin

Distilled from technical reports, e-mails and analyses written for an owner and for third parties (service partners, a charter company CEO, an accountant), revised many times on their feedback. Fleet electrical schematics of about 300 pages per vessel were analysed this way; one helper once wrote text files into the source folder and they were moved out.
