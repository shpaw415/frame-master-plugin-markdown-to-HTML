import { fileURLToPath } from "bun";
import type { FrameMasterPlugin } from "frame-master/plugin/types";
import md, { type Options } from "markdown-it";

export type markdownToHTMLOptions = {
  entrypoints?: string[];
  markdownItOptions?: Options;
};

const cwd = process.cwd();

const markdownPlugin: (Options: Options) => Bun.BunPlugin = (options) => ({
  name: "markdown-loader",
  setup(build) {
    const parser = md(options);
    const mdEntryPoints = (build.config?.entrypoints || [])
      .filter((entry) => entry.endsWith(".md"))
      .map((entry) => Bun.resolveSync(entry, cwd))
      .map((entry) => entry.split(":").slice(1).join(":"));

    console.log("Markdown entry points:", mdEntryPoints);

    build.onResolve({ filter: /\.md$/ }, (args) => {
      return { path: args.path, namespace: "markdown" };
    });

    build.onLoad({ filter: /\.md$/, namespace: "markdown" }, async (args) => {
      const text = await Bun.file(args.path).text();
      const html = parser.render(text);
      return {
        contents: html,
        loader: "html",
      };
    });
  },
});

/**
 * markdownToHTML - Frame-Master Plugin
 *
 * Description: Transforms Markdown files to HTML strings on import.
 */
export default function markdownToHTML(
  options?: markdownToHTMLOptions
): FrameMasterPlugin {
  return {
    name: "markdownToHTML",
    version: "0.1.0",

    runtimePlugins: [markdownPlugin(options?.markdownItOptions || {})],
    build: {
      buildConfig: {
        plugins: [markdownPlugin(options?.markdownItOptions || {})],
        entrypoints: options?.entrypoints,
      },
    },
    requirement: {
      frameMasterVersion: "^2.0.0",
      bunVersion: ">=1.2.0",
    },
  };
}
