import type { FrameMasterConfig } from "frame-master/server/types";
import markdownToHTML from "../index";
import servefrombuild from "frame-master-plugin-serve-from-build";

export default {
  HTTPServer: {
    port: 3002,
  },
  plugins: [
    markdownToHTML({
      entrypoints: ["index.md"],
      syntaxHighlight: { theme: "both" },
      mermaid: { theme: "default" },
      // Test dynamic asEntrypoint function
      asEntrypoint: (filePath) => ({
        title: `Page: ${filePath.split("/").pop()?.replace(".md", "")}`,
        head: `<meta name="source" content="${filePath}">`,
        bodyClass: "markdown-page",
      }),
    }),
    servefrombuild({
      buildDir: ".frame-master/build",
      plainURLPaths: ["index.html"],
    }),
  ],
} satisfies FrameMasterConfig;
