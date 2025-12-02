import type { Root, Element } from "hast";

/**
 * Feature module interface for extending markdown processing
 */
export interface MarkdownFeature {
  /**
   * Unique name for the feature
   */
  name: string;

  /**
   * remark plugin to apply during markdown parsing (optional)
   */
  remarkPlugin?: () => (tree: any) => void;

  /**
   * rehype plugin to apply during HTML transformation (optional)
   */
  rehypePlugin?: () => (tree: Root) => void | Promise<void>;

  /**
   * CSS to inject into the output (optional)
   */
  css?: string;

  /**
   * Script to inject into the output (optional)
   */
  script?: string;

  /**
   * Post-process the final HTML (optional)
   */
  postProcess?: (html: string) => string;
}

/**
 * Syntax highlighting options
 */
export interface SyntaxHighlightOptions {
  /**
   * Starry-night theme to use.
   * @example "both" | "dark" | "light" | "high-contrast" | "dimmed"
   */
  theme?: "both" | "dark" | "light" | "high-contrast" | "dimmed" | string;
}

/**
 * Mermaid diagram options
 */
export interface MermaidOptions {
  /**
   * Whether to enable mermaid support
   * @default false
   */
  enabled?: boolean;

  /**
   * Mermaid theme to use
   * @default "default"
   */
  theme?: "default" | "dark" | "forest" | "neutral" | "base" | string;

  /**
   * Custom mermaid configuration
   */
  config?: Record<string, unknown>;
}

/**
 * Options for rendering markdown as a full HTML page (entrypoint)
 */
export interface AsEntrypointOptions {
  /**
   * Path to a CSS file to link in the <head>
   */
  css?: string;

  /**
   * Additional content to inject into the <head> section
   * Can be meta tags, scripts, additional stylesheets, etc.
   */
  head?: string;

  /**
   * Page title (extracted from first h1 if not provided)
   */
  title?: string;

  /**
   * Language attribute for the <html> tag
   * @default "en"
   */
  lang?: string;

  /**
   * Additional attributes for the <body> tag
   */
  bodyClass?: string;
}

/**
 * Function signature for dynamic entrypoint options based on file path
 */
export type AsEntrypointFunction = (
  path: string
) => AsEntrypointOptions | Promise<AsEntrypointOptions>;

/**
 * AsEntrypoint can be either static options or a function that receives the file path
 */
export type AsEntrypointConfig = AsEntrypointOptions | AsEntrypointFunction;

/**
 * Main plugin options
 */
export interface MarkdownToHTMLOptions {
  /**
   * Build entrypoints for markdown files
   */
  entrypoints?: string[];

  /**
   * Custom HTML post-processor
   */
  parseHTML?: (html: string, style: string) => string;

  /**
   * Raw CSS string to include in the generated HTML.
   */
  style?: string;

  /**
   * Syntax highlighting configuration
   */
  syntaxHighlight?: SyntaxHighlightOptions | false;

  /**
   * Mermaid diagram support
   */
  mermaid?: MermaidOptions | boolean;

  /**
   * Additional feature modules to extend functionality
   */
  features?: MarkdownFeature[];

  /**
   * Wrapper element class name
   * @default "markdown-body"
   */
  wrapperClass?: string;

  /**
   * When set, generates a full HTML page with doctype, head, and body.
   * Useful when using markdown files as entrypoints.
   * Can be a static options object or a function that receives the file path.
   *
   * @example Static options
   * ```ts
   * asEntrypoint: { title: "My Page", css: "/styles.css" }
   * ```
   *
   * @example Dynamic options based on file path
   * ```ts
   * asEntrypoint: (path) => ({
   *   title: path.includes("docs") ? "Documentation" : "Page",
   *   css: "/styles.css"
   * })
   * ```
   */
  asEntrypoint?: AsEntrypointConfig;
}
