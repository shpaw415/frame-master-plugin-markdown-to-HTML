/**
 * frame-master-plugin-markdown-to-html
 *
 * A modular markdown-to-HTML plugin for Frame-Master.
 *
 * Features:
 * - Syntax highlighting via starry-night
 * - Mermaid diagram support
 * - Extensible feature system
 *
 * @example Basic usage
 * ```ts
 * import markdownToHTML from "frame-master-plugin-markdown-to-html";
 *
 * export default {
 *   plugins: [
 *     markdownToHTML({
 *       syntaxHighlight: { theme: "both" },
 *     }),
 *   ],
 * };
 * ```
 *
 * @example With mermaid support
 * ```ts
 * import markdownToHTML from "frame-master-plugin-markdown-to-html";
 *
 * export default {
 *   plugins: [
 *     markdownToHTML({
 *       syntaxHighlight: { theme: "dark" },
 *       mermaid: { theme: "dark" },
 *     }),
 *   ],
 * };
 * ```
 *
 * @example Custom feature
 * ```ts
 * import markdownToHTML from "frame-master-plugin-markdown-to-html";
 * import type { MarkdownFeature } from "frame-master-plugin-markdown-to-html";
 *
 * const customFeature: MarkdownFeature = {
 *   name: "my-feature",
 *   postProcess: (html) => html.replace(/foo/g, "bar"),
 * };
 *
 * export default {
 *   plugins: [
 *     markdownToHTML({
 *       features: [customFeature],
 *     }),
 *   ],
 * };
 * ```
 */

// Re-export everything from the modular structure
export {
  default,
  syntaxHighlight,
  mermaidDiagrams,
  getMermaidScript,
} from "./src/index";

export type {
  MarkdownToHTMLOptions,
  MarkdownFeature,
  MermaidOptions,
  SyntaxHighlightOptions,
} from "./src/types";
