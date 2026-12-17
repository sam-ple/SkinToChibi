# UI font

- Source: https://github.com/google/fonts/tree/main/ofl/zenkakugothicnew
- Family: Zen Kaku Gothic New, bold 700 only (brand and main editor titles); body copy, labels and controls use platform system fonts.
- License: SIL Open Font License 1.1, reproduced verbatim in `assets/fonts/OFL.txt`.
- Subset: UI characters from the four public HTML pages and `js/*.js`, plus Latin-1, Japanese kana, punctuation and full-width/half-width characters. The WOFF2 file retains the original font copyright and licensing metadata. Unsupported characters (such as arbitrary user-entered kanji) use platform font fallback.
- All font requests use same-origin relative paths. No Google Fonts CDN, analytics or new scripts are used.
- If translated labels are added or altered, regenerate the subset from the original upstream TTFs and the updated character set using FontTools with Brotli support; keep the unmodified upstream OFL notice. Check glyph coverage and fallback in browser.
- The experimental `avatar/` page retains its own CSS and is outside this design change.
