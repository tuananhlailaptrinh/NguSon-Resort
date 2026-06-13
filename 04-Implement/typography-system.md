# Typography System – Ngũ Sơn Resort & Spa

This document defines the global typography standards for the Ngũ Sơn Resort project, ensuring a premium, elegant, and nature-inspired luxury experience.

## 1. Font Families

### Heading Font: **Cormorant Garamond**
- **Type:** Serif
- **Vibe:** Elegant, timeless, luxury, high-end.
- **Usage:** Hero titles, section headers, dashboard titles, card headings, branding elements.

### Body Font: **Plus Jakarta Sans**
- **Type:** Sans-serif
- **Vibe:** Modern, clean, highly readable, premium.
- **Usage:** Paragraphs, form inputs, tables, navigation, buttons, dashboard content, UI elements.

## 2. Typography Scale (Tokens)

| Token | Font Family | Size | Weight | Usage |
|-------|-------------|------|--------|-------|
| **H1** | Cormorant Garamond | 48px | 600 | Main Hero titles, Page titles |
| **H2** | Cormorant Garamond | 36px | 600 | Section titles |
| **H3** | Cormorant Garamond | 28px | 600 | Dashboard titles, Subsection titles |
| **H4** | Cormorant Garamond | 24px | 600 | Card headings, Small section titles |
| **Body Large** | Plus Jakarta Sans | 18px | 400 | Intro paragraphs, Featured text |
| **Body** | Plus Jakarta Sans | 16px | 400 | Default text, content, forms |
| **Small** | Plus Jakarta Sans | 14px | 400 | Secondary text, table data, labels |
| **Caption** | Plus Jakarta Sans | 12px | 400 | Meta info, badges, small labels |

## 3. Implementation (Tailwind Utilities)

The system is implemented via custom Tailwind utilities in `index.css`:

- `@utility h1-text`: 48px Serif
- `@utility h2-text`: 36px Serif
- `@utility h3-text`: 28px Serif
- `@utility h4-text`: 24px Serif
- `@utility body-large`: 18px Sans
- `@utility body-text`: 16px Sans
- `@utility small-text`: 14px Sans
- `@utility caption-text`: 12px Sans

## 4. Design Guidelines

1. **Avoid Hardcoding:** Never use `font-family` or explicit pixel sizes in components.
2. **Hierarchy:** Stick to the H1-H4 hierarchy. Do not skip levels.
3. **Contrast:** Use font weights to create hierarchy within the same size token.
4. **Legibility:** Maintain a minimum of `1.5` line-height for body text.
