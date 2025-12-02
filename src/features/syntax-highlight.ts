import type { MarkdownFeature, SyntaxHighlightOptions } from "../types";
import { createStarryNight, common } from "@wooorm/starry-night";
import { visit } from "unist-util-visit";
import { dirname, join } from "path";
import type { Root, Element } from "hast";

const cwd = process.cwd();

/**
 * Creates a syntax highlighting feature using starry-night
 */
export function syntaxHighlight(
  options: SyntaxHighlightOptions = {}
): MarkdownFeature {
  // Initialize starry-night once
  const starryNightPromise = createStarryNight(common);
  let themeCSS: string | null = null;

  // Load theme CSS if specified
  const loadTheme = async () => {
    if (!options.theme || themeCSS !== null) return themeCSS;

    try {
      let themePath: string;
      try {
        themePath = Bun.resolveSync(
          `@wooorm/starry-night/style/${options.theme}.css`,
          cwd
        );
      } catch {
        // Fallback: resolve package root and construct path
        const pkgPath = Bun.resolveSync("@wooorm/starry-night", cwd);
        themePath = join(dirname(pkgPath), "style", `${options.theme}.css`);
      }
      themeCSS = await Bun.file(themePath).text();
    } catch (e) {
      console.warn(
        `[syntaxHighlight] Could not load theme "${options.theme}":`,
        e
      );
      themeCSS = "";
    }

    return themeCSS;
  };

  return {
    name: "syntax-highlight",

    rehypePlugin: () => {
      return async (tree: Root) => {
        const starryNight = await starryNightPromise;

        visit(
          tree,
          "element",
          (node: Element, index, parent: Element | null) => {
            if (
              node.tagName !== "code" ||
              !parent ||
              parent.tagName !== "pre"
            ) {
              return;
            }

            const className = (node.properties?.className as string[]) || [];
            const language = className.find((c: string) =>
              c.startsWith("language-")
            );
            if (!language) return;

            const langName = language.slice(9);

            // Skip mermaid blocks - they're handled by the mermaid feature
            if (langName === "mermaid") return;

            const scope = starryNight.flagToScope(langName);
            if (!scope) return;

            const value = (node.children[0] as any)?.value;
            if (!value) return;

            const fragment = starryNight.highlight(value, scope);
            node.children = fragment.children as any;
          }
        );
      };
    },

    get css() {
      // This will be populated after first use
      return themeCSS || "";
    },

    postProcess: (html: string) => {
      // Inject theme CSS if loaded
      if (options.theme) {
        // We need to load the theme synchronously for post-processing
        // This is a workaround - ideally the theme would be loaded earlier
        return html;
      }
      return html;
    },
  };
}

/**
 * Creates a feature loader that handles async theme loading
 */
export async function loadSyntaxHighlightCSS(
  options: SyntaxHighlightOptions
): Promise<string> {
  if (!options.theme) return "";

  try {
    let themePath: string;
    try {
      themePath = Bun.resolveSync(
        `@wooorm/starry-night/style/${options.theme}.css`,
        cwd
      );
    } catch {
      const pkgPath = Bun.resolveSync("@wooorm/starry-night", cwd);
      themePath = join(dirname(pkgPath), "style", `${options.theme}.css`);
    }
    return await Bun.file(themePath).text();
  } catch (e) {
    console.warn(
      `[syntaxHighlight] Could not load theme "${options.theme}":`,
      e
    );
    return "";
  }
}
