import type { FrameMasterPlugin } from "frame-master/plugin/types";
import { createStarryNight, common } from "@wooorm/starry-night";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import rehypeStringify from "rehype-stringify";
import { visit } from "unist-util-visit";
import { dirname, join } from "path";

export type markdownToHTMLOptions = {
  entrypoints?: string[];
  parseHTML?: (html: string) => string;
  /**
   * Path to a CSS file to include in the generated HTML.
   * Useful for syntax highlighting themes.
   */
  css?: string;
  /**
   * Raw CSS string to include in the generated HTML.
   */
  style?: string;
  /**
   * Starry-night theme to use.
   * @example "both" | "dark" | "light"
   */
  theme?: "both" | "dark" | "light" | "high-contrast" | "dimmed" | string;
};

const cwd = process.cwd();

/**
 * markdownToHTML - Frame-Master Plugin
 *
 * Description: Transforms Markdown files to HTML strings on import.
 */
export default function markdownToHTML(
  options?: markdownToHTMLOptions
): FrameMasterPlugin {
  const markdownPlugin: Bun.BunPlugin = {
    name: "markdown-loader",
    setup(build) {
      // Initialize starry-night
      const starryNightPromise = createStarryNight(common);

      build.onResolve({ filter: /\.md$/ }, (args) => {
        return { path: args.path, namespace: "markdown" };
      });

      build.onLoad({ filter: /\.md$/, namespace: "markdown" }, async (args) => {
        const text = await Bun.file(args.path).text();
        const starryNight = await starryNightPromise;

        const file = await unified()
          .use(remarkParse)
          .use(remarkRehype)
          .use(() => {
            return (tree) => {
              visit(tree, "element", (node: any, index, parent: any) => {
                if (
                  node.tagName !== "code" ||
                  !parent ||
                  parent.tagName !== "pre"
                ) {
                  return;
                }

                const className = node.properties.className || [];
                const language = className.find((c: string) =>
                  c.startsWith("language-")
                );
                if (!language) return;

                const scope = starryNight.flagToScope(language.slice(9));
                if (!scope) return;

                const value = node.children[0].value;
                if (!value) return;

                const fragment = starryNight.highlight(value, scope);
                node.children = fragment.children;
              });
            };
          })
          .use(rehypeStringify)
          .process(text);

        let html = String(file);

        if (options?.theme) {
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
              themePath = join(
                dirname(pkgPath),
                "style",
                `${options.theme}.css`
              );
            }
            const themeCSS = await Bun.file(themePath).text();
            html = `<style>${themeCSS}</style>\n${html}`;
          } catch (e) {
            console.warn(
              `[markdownToHTML] Could not load theme "${options.theme}":`,
              e
            );
          }
        }

        if (options?.css) {
          html = `<link rel="stylesheet" href="${options.css}">\n${html}`;
        }
        if (options?.style) {
          html = `<style>${options.style}</style>\n${html}`;
        }

        if (options?.parseHTML) {
          html = options.parseHTML(html);
        } else {
          html = `<section class="markdown-body">\n${html}\n</section>`;
        }

        return {
          contents: html,
          loader: "html",
        };
      });
    },
  };

  return {
    name: "markdownToHTML",
    version: "0.1.0",

    runtimePlugins: [markdownPlugin],
    build: {
      buildConfig: {
        plugins: [markdownPlugin],
        entrypoints: options?.entrypoints,
      },
    },
    requirement: {
      frameMasterVersion: "^2.0.0",
      bunVersion: ">=1.2.0",
    },
  };
}
