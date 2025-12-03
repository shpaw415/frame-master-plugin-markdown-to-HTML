import type { FrameMasterPlugin } from "frame-master/plugin/types";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import rehypeStringify from "rehype-stringify";
import type { Root } from "hast";
import { version, name } from "../package.json";

import type {
  MarkdownToHTMLOptions,
  MarkdownFeature,
  MermaidOptions,
  AsEntrypointOptions,
  AsEntrypointConfig,
  AsEntrypointFunction,
} from "./types";
import {
  syntaxHighlight,
  loadSyntaxHighlightCSS,
  mermaidDiagrams,
} from "./features";

export type {
  MarkdownToHTMLOptions,
  MarkdownFeature,
  MermaidOptions,
  SyntaxHighlightOptions,
  AsEntrypointOptions,
  AsEntrypointConfig,
  AsEntrypointFunction,
} from "./types";

export { syntaxHighlight, mermaidDiagrams, getMermaidScript } from "./features";

/**
 * Helper to extract the first h1 content for page title
 */
function extractTitle(html: string): string | undefined {
  const match = html.match(/<h1[^>]*>([^<]+)<\/h1>/i);
  return match?.[1]?.trim();
}

/**
 * Generate a full HTML page with doctype
 */
function generateFullPage(
  content: string,
  options: {
    cssBlocks: string[];
    scriptBlocks: string;
    wrapperClass: string;
    asEntrypoint: AsEntrypointOptions;
  }
): string {
  const { cssBlocks, scriptBlocks, wrapperClass, asEntrypoint } = options;
  const {
    css,
    head = "",
    title = extractTitle(content) || "Document",
    lang = "en",
    bodyClass,
  } = asEntrypoint;

  const cssLink = css ? `<link rel="stylesheet" href="${css}">` : "";
  const bodyClassAttr = bodyClass ? ` class="${bodyClass}"` : "";
  const inlineStyles =
    cssBlocks.length > 0 ? `<style>\n${cssBlocks.join("\n")}\n</style>` : "";

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  ${cssLink}
  ${inlineStyles}
  ${head}
</head>
<body${bodyClassAttr}>
  <section class="${wrapperClass}">
    ${content}
  </section>
  ${scriptBlocks}
</body>
</html>`;
}

/**
 * markdownToHTML - Frame-Master Plugin
 *
 * A modular markdown-to-HTML plugin with support for:
 * - Syntax highlighting via starry-night
 * - Mermaid diagrams
 * - Custom feature modules
 *
 * @example
 * ```ts
 * import markdownToHTML from "frame-master-plugin-markdown-to-html";
 *
 * export default {
 *   plugins: [
 *     markdownToHTML({
 *       syntaxHighlight: { theme: "both" },
 *       mermaid: { theme: "dark" },
 *     }),
 *   ],
 * };
 * ```
 */
export default function markdownToHTML(
  options: MarkdownToHTMLOptions = {}
): FrameMasterPlugin {
  const {
    entrypoints,
    parseHTML,
    style,
    syntaxHighlight: syntaxHighlightOpts = {},
    mermaid: mermaidOpts = false,
    features: customFeatures = [],
    wrapperClass = "markdown-body",
    asEntrypoint,
  } = options;

  // Build feature list
  const features: MarkdownFeature[] = [];

  // Add syntax highlighting if not disabled
  if (syntaxHighlightOpts !== false) {
    features.push(syntaxHighlight(syntaxHighlightOpts));
  }

  // Add mermaid support if enabled
  if (mermaidOpts) {
    const mermaidOptions: MermaidOptions =
      typeof mermaidOpts === "boolean" ? {} : mermaidOpts;
    features.push(mermaidDiagrams(mermaidOptions));
  }

  // Add custom features
  features.push(...customFeatures);

  const markdownPlugin: Bun.BunPlugin = {
    name: "markdown-loader",
    setup(build) {
      build.onResolve({ filter: /\.md$/ }, (args) => {
        return { path: args.path, namespace: "markdown" };
      });

      build.onLoad({ filter: /\.md$/, namespace: "markdown" }, async (args) => {
        const text = await Bun.file(args.path).text();

        // Build the unified processor with proper typing
        // We use any here because unified's type system is complex
        // and we're dynamically adding plugins
        let processor: any = unified().use(remarkParse);

        // Apply remark plugins from features
        for (const feature of features) {
          if (feature.remarkPlugin) {
            processor = processor.use(feature.remarkPlugin);
          }
        }

        // Convert to HTML
        processor = processor.use(remarkRehype);

        // Apply rehype plugins from features
        for (const feature of features) {
          if (feature.rehypePlugin) {
            processor = processor.use(feature.rehypePlugin);
          }
        }

        processor = processor.use(rehypeStringify);

        const file = await processor.process(text);
        let html = String(file);

        // Collect all CSS and scripts from features
        const cssBlocks: string[] = [];
        const scriptBlocks: string[] = [];

        // Load theme CSS for syntax highlighting
        if (syntaxHighlightOpts !== false && syntaxHighlightOpts.theme) {
          const themeCSS = await loadSyntaxHighlightCSS(syntaxHighlightOpts);
          if (themeCSS) {
            cssBlocks.push(themeCSS);
          }
        }

        // Collect CSS and scripts from all features
        for (const feature of features) {
          if (feature.css) {
            cssBlocks.push(feature.css);
          }
          if (feature.script) {
            scriptBlocks.push(feature.script);
          }
        }

        // Add user-provided CSS
        if (style) {
          cssBlocks.push(style);
        }

        // Build the final HTML
        const cssOutput =
          cssBlocks.length > 0
            ? `<style>\n${cssBlocks.join("\n")}\n</style>\n`
            : "";

        const scriptOutput = scriptBlocks.join("\n");

        // Apply feature post-processors
        for (const feature of features) {
          if (feature.postProcess) {
            html = feature.postProcess(html);
          }
        }

        // Generate final output
        if (asEntrypoint) {
          // Resolve asEntrypoint options (can be static or function)
          const entrypointOptions: AsEntrypointOptions =
            typeof asEntrypoint === "function"
              ? await asEntrypoint(args.path)
              : asEntrypoint;

          // Generate a full HTML page with doctype
          html = generateFullPage(html, {
            cssBlocks,
            scriptBlocks: scriptOutput,
            wrapperClass,
            asEntrypoint: entrypointOptions,
          });
        } else if (parseHTML) {
          // Apply user's parseHTML
          html = parseHTML(html, cssOutput);
          html = `${html}${scriptOutput}`;
        } else {
          // Default: wrap with section
          html = `${cssOutput}<section class="${wrapperClass}">\n${html}\n</section>`;
          html = `${html}${scriptOutput}`;
        }

        return {
          contents: html,
          loader: "html",
        };
      });
    },
  };

  return {
    name,
    version,

    runtimePlugins: [markdownPlugin],
    build: {
      buildConfig: {
        plugins: [markdownPlugin],
        entrypoints,
      },
    },
    requirement: {
      frameMasterVersion: "^2.0.0",
      bunVersion: ">=1.2.0",
    },
  };
}
