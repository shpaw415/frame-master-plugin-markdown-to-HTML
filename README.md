# frame-master-plugin-markdown-to-html

A **Frame-Master** plugin that transforms Markdown files into HTML strings on import. It uses **unified**, **remark**, and **rehype** for parsing, and **starry-night** for beautiful, syntax-highlighted code blocks.

## Features

- 📝 **Import Markdown as HTML**: Directly import `.md` files in your TypeScript/JavaScript code.
- 🎨 **Syntax Highlighting**: Built-in support for `@wooorm/starry-night` for VS Code-like syntax highlighting.
- 📊 **Mermaid Diagrams**: Native support for mermaid diagram syntax.
- 🔌 **Modular Architecture**: Easily extend with custom feature modules.
- 💅 **Theming**: Easily apply themes like `dark`, `light`, `both` (auto-switching), or custom CSS.
- 🔧 **Customizable**: Inject custom CSS or post-process the generated HTML.
- ⚡ **Bun Native**: Optimized for Bun's runtime and build system.

## Installation

```bash
bun add frame-master-plugin-markdown-to-html
```

## Usage

Add the plugin to your `frame-master.config.ts`:

```typescript
import type { FrameMasterConfig } from "frame-master/server/types";
import markdownToHTML from "frame-master-plugin-markdown-to-html";

const config: FrameMasterConfig = {
  HTTPServer: { port: 3000 },
  plugins: [
    markdownToHTML({
      // Enable syntax highlighting with a built-in theme
      syntaxHighlight: { theme: "both" }, // "dark" | "light" | "both" | "high-contrast" | "dimmed"

      // Enable mermaid diagrams
      mermaid: true, // or { theme: "dark" }

      // inject raw CSS
      // style: "pre { background: #f0f0f0; padding: 1rem; }",
    }),
  ],
};

export default config;
```

### Importing Markdown

In your application code:

```typescript
import content from "./posts/hello-world.md";

console.log(content);
// Outputs: "<h1>Hello World</h1><p>...</p>"
```

### Mermaid Diagrams

With mermaid enabled, you can use mermaid code blocks in your markdown:

````markdown
# My Document

```mermaid
graph TD;
    A-->B;
    A-->C;
    B-->D;
    C-->D;
```
````

The plugin transforms mermaid code blocks into `<pre class="mermaid">` elements and automatically includes the mermaid library for client-side rendering.

### Custom Mermaid Configuration

```typescript
markdownToHTML({
  mermaid: {
    theme: "dark", // "default" | "dark" | "forest" | "neutral" | "base"
    config: {
      // Any mermaid configuration options
      securityLevel: "loose",
      fontFamily: "monospace",
    },
  },
});
```

### Using as Entrypoint

You can also use Markdown files directly as entrypoints in your build configuration. This will generate a standalone HTML file.

```typescript
// frame-master.config.ts
import markdownToHTML from "frame-master-plugin-markdown-to-html";

export default {
  plugins: [
    markdownToHTML({
      entrypoints: ["./src/pages/about.md"],
      syntaxHighlight: { theme: "both" },
    }),
  ],
};
```

### Full HTML Page Generation

Use the `asEntrypoint` option to generate a complete HTML page with doctype, head, and body:

```typescript
markdownToHTML({
  entrypoints: ["./docs/readme.md"],
  asEntrypoint: {
    // Link to an external CSS file
    css: "/styles/docs.css",
    // Additional content for the <head> section
    head: `
      <meta name="description" content="Documentation">
      <link rel="icon" href="/favicon.ico">
    `,
    // Page title (auto-extracted from first h1 if not set)
    title: "My Documentation",
    // HTML lang attribute (default: "en")
    lang: "en",
    // Class for the <body> element
    bodyClass: "docs-page",
  },
});
```

This generates:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My Documentation</title>
    <link rel="stylesheet" href="/styles/docs.css" />
    <style>
      /* inline styles from features */
    </style>
    <meta name="description" content="Documentation" />
    <link rel="icon" href="/favicon.ico" />
  </head>
  <body class="docs-page">
    <section class="markdown-body">
      <!-- Your markdown content -->
    </section>
    <!-- Scripts from features (e.g., mermaid) -->
  </body>
</html>
```

### Dynamic Page Options

You can also pass a function to `asEntrypoint` that receives the file path and returns the options dynamically:

```typescript
markdownToHTML({
  entrypoints: ["./docs/**/*.md"],
  asEntrypoint: (filePath) => {
    // Generate different options based on file path
    const isApiDoc = filePath.includes("/api/");

    return {
      title: isApiDoc ? "API Reference" : "Documentation",
      css: isApiDoc ? "/styles/api.css" : "/styles/docs.css",
      head: `<meta name="generator" content="markdownToHTML">`,
      bodyClass: isApiDoc ? "api-docs" : "docs",
    };
  },
});
```

The function can also be async:

```typescript
asEntrypoint: async (filePath) => {
  const metadata = await loadMetadata(filePath);
  return {
    title: metadata.title,
    head: `<meta name="description" content="${metadata.description}">`,
  };
};
```

## Custom Features

The plugin supports a modular feature system. You can create custom features to extend the markdown processing:

```typescript
import markdownToHTML from "frame-master-plugin-markdown-to-html";
import type { MarkdownFeature } from "frame-master-plugin-markdown-to-html";

const timestampFeature: MarkdownFeature = {
  name: "timestamp",
  postProcess: (html) => {
    return html.replace("{{timestamp}}", new Date().toISOString());
  },
  style: `.timestamp { color: gray; font-size: 0.8em; }`,
};

export default {
  plugins: [
    markdownToHTML({
      features: [timestampFeature],
    }),
  ],
};
```

### Feature Interface

```typescript
interface MarkdownFeature {
  name: string;
  remarkPlugin?: () => (tree: any) => void;
  rehypePlugin?: () => (tree: Root) => void | Promise<void>;
  script?: string;
  postProcess?: (html: string) => string;
}
```

## Configuration Options

| Option            | Type                                       | Description                                                       |
| ----------------- | ------------------------------------------ | ----------------------------------------------------------------- |
| `syntaxHighlight` | `{ theme: string } \| false`               | Syntax highlighting config or `false` to disable.                 |
| `mermaid`         | `boolean \| MermaidOptions`                | Enable mermaid diagrams with optional configuration.              |
| `features`        | `MarkdownFeature[]`                        | Custom feature modules to extend functionality.                   |
| `style`           | `string`                                   | Raw CSS string to inject into a `<style>` tag.                    |
| `parseHTML`       | `(html, style) => string`                  | Function to post-process the generated HTML string.               |
| `entrypoints`     | `string[]`                                 | List of entrypoints if you need specific build handling.          |
| `wrapperClass`    | `string`                                   | CSS class for the wrapper element (default: `"markdown-body"`).   |
| `asEntrypoint`    | `AsEntrypointOptions \| (path) => Options` | Generate a full HTML page with doctype. Can be static or dynamic. |

### AsEntrypointOptions

| Option      | Type     | Description                                             |
| ----------- | -------- | ------------------------------------------------------- |
| `css`       | `string` | Path to a CSS file to link in the `<head>`.             |
| `head`      | `string` | Additional content to inject into the `<head>` section. |
| `title`     | `string` | Page title (extracted from first h1 if not provided).   |
| `lang`      | `string` | Language attribute for `<html>` tag (default: `"en"`).  |
| `bodyClass` | `string` | CSS class for the `<body>` element.                     |

### MermaidOptions

| Option   | Type                  | Description                           |
| -------- | --------------------- | ------------------------------------- |
| `theme`  | `string`              | Mermaid theme (default: `"default"`). |
| `config` | `Record<string, any>` | Custom mermaid configuration object.  |

## Importing Individual Features

You can also import and use individual features:

```typescript
import {
  syntaxHighlight,
  mermaidDiagrams,
} from "frame-master-plugin-markdown-to-html/features";

// Use them in your own unified pipeline
```

## License

MIT
