const LOCALE_FONTS: Record<string, string> = {
  // Two weights, not three. Each weight of Noto Sans JP is ~30 KB gz across ~124 subsets, and
  // 500 had a single consumer (`.shell-nav-link`) which is now 400. Measured: 91,937 -> 61,265
  // B gz. A `400..700` variable range is NOT smaller here — it measures 122,356 B, because the
  // subset count, not the weight axis, is what dominates.
  ja: 'family=Noto+Sans+JP:wght@400;700',
  th: 'family=Noto+Sans+Thai:wght@400;500;700'
};

export const localeFontHref = (lang: string) => {
  const families = LOCALE_FONTS[lang];
  return families && `https://fonts.googleapis.com/css2?${families}&display=swap`;
};

// Only the printed faces use this family (`.print-card` in namecard-print.css); the page around
// them uses the site's own fonts.
export const namecardFontHref = () =>
  'https://fonts.googleapis.com/css2?family=M+PLUS+1p:wght@400;700&display=swap';
