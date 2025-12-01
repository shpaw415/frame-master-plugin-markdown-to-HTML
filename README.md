# frame-master-plugin-markdown-to-html

A **Frame-Master** plugin that transforms Markdown files into HTML strings on import. It uses **unified**, **remark**, and **rehype** for parsing, and **starry-night** for beautiful, syntax-highlighted code blocks.

## Features

- 📝 **Import Markdown as HTML**: Directly import `.md` files in your TypeScript/JavaScript code.
- 🎨 **Syntax Highlighting**: Built-in support for `@wooorm/starry-night` for VS Code-like syntax highlighting.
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
      theme: "both", // "dark" | "light" | "both" | "high-contrast" | "dimmed"

      // Or provide your own CSS file
      // css: "./styles/markdown.css",

      // Or inject raw CSS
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

### Using as Entrypoint

You can also use Markdown files directly as entrypoints in your build configuration. This will generate a standalone HTML file.

```typescript
// frame-master.config.ts
import markdownToHTML from "frame-master-plugin-markdown-to-html";

export default {
  plugins: [
    markdownToHTML({
      entrypoints: ["./src/pages/about.md"],
      theme: "both",
    }),
  ],
};
```

This will output `dist/about.html` (or wherever your build output is configured) with the rendered Markdown and styles.

## Configuration Options

| Option        | Type                       | Description                                                  |
| ------------- | -------------------------- | ------------------------------------------------------------ |
| `theme`       | `string`                   | Built-in starry-night theme name (e.g., `"both"`, `"dark"`). |
| `css`         | `string`                   | Path to a custom CSS file to link in the generated HTML.     |
| `style`       | `string`                   | Raw CSS string to inject into a `<style>` tag.               |
| `parseHTML`   | `(html: string) => string` | Function to post-process the generated HTML string.          |
| `entrypoints` | `string[]`                 | List of entrypoints if you need specific build handling.     |

## License

MIT
