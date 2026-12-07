# Lytemint

**Lytemint** is a minimal, high-accessibility Hugo theme built for large static archives of historical works, scriptures, and commentaries (100,000+ pages).

## Key Features

- **WCAG AAA Contrast & Archival Themes**: Light (`#FAF9F6`), Sepia (`#F4ECD8`), and Dark (`#141413`) palettes with >= 7:1 body contrast, instant anti-FOUC initialization, and `A-` / `A+` reading font scaling.
- **Readable Typography**: Merriweather serif (`65ch` measure) for long-form reading paired with native system sans-serif for navigation, metadata, and verse numbers.
- **Scripture & Commentary Ready**:
  - Automatic leading `<h1>` hoisting so Markdown files beginning with `# Chapter Title` never produce duplicate `<h1>` elements.
  - Progressive Paragraph / Verse-by-Verse toggle for standard Markdown scripture (`**¹** ...`) and `{{</* verse */>}}` shortcodes.
  - Styled scholarly footnotes with `:target` highlighting and sticky chapter outline / jump pills.
- **100,000+ Page Architecture**:
  - Zero site-wide `.Site.RegularPages` loops inside page templates; book-local chapter navigation (`O(chapters)`).
  - Automatic **Multi-Sitemap Index** (`/sitemap.xml` -> `/sitemaps/<work>.xml`) split by subsection and chunked at `maxUrls` (default `25,000`, capped at `50,000`).
  - Built-in JSON-LD structured data (`WebSite`, `CollectionPage`, `Chapter`, `Article`, `BreadcrumbList`) and `/llms.txt` for AI search discovery.

## Recommended Content Structure

```text
content/
  _index.md
  bible/
    _index.md
    kjv/
      _index.md
      john/
        _index.md      # group: "New Testament", listStyle: "chapters"
        3.md
  commentaries/
    _index.md
    mhenry-concise/
      _index.md
      john/
        _index.md
        3.md
```

## Running the Example Site

```bash
hugo server --source exampleSite --themesDir ../..
```

Or build to a directory:

```bash
hugo --source exampleSite --themesDir ../..
```

## Configuration

See `hugo.toml` and `exampleSite/hugo.toml` for all `[params.lytemint]` options including `defaultTheme`, `inlineCSS`, `fonts.provider`, `sitemap.maxUrls`, `sitemap.splitBySubsection`, and `ai.enableLlmsTxt`.
