import type { FrameMasterConfig } from "frame-master/server/types";
import markdownToHTML from "../index";
import servefrombuild from "frame-master-plugin-serve-from-build";

export default {
  HTTPServer: {
    port: 3001,
  },
  plugins: [
    markdownToHTML({
      entrypoints: ["index.md"],
      theme: "light",
    }),
    servefrombuild({
      buildDir: ".frame-master/build",
      plainURLPaths: ["index.html"],
    }),
  ],
} satisfies FrameMasterConfig;
