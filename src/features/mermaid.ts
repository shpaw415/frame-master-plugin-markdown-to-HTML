import type { MarkdownFeature, MermaidOptions } from "../types";
import { visit } from "unist-util-visit";
import type { Root, Element } from "hast";

const DEFAULT_MERMAID_VERSION = "11.12.2";

/**
 * Creates a mermaid diagram feature
 *
 * This feature transforms ```mermaid code blocks into <pre class="mermaid">
 * elements that can be rendered client-side by the mermaid library.
 */
export function mermaidDiagrams(options: MermaidOptions = {}): MarkdownFeature {
  const { theme = "default", config = {} } = options;

  const mermaidConfig = {
    startOnLoad: true,
    theme,
    ...config,
  };

  return {
    name: "mermaid",

    rehypePlugin: () => {
      return (tree: Root) => {
        visit(tree, "element", (node: Element, index, parent: any) => {
          // Look for <code class="language-mermaid"> inside <pre>
          if (node.tagName !== "code" || !parent || parent.tagName !== "pre") {
            return;
          }

          const className = (node.properties?.className as string[]) || [];
          const isMermaid = className.some(
            (c: string) => c === "language-mermaid"
          );

          if (!isMermaid) return;

          // Get the mermaid diagram content
          const textNode = node.children[0];
          const diagramCode =
            textNode && "value" in textNode ? textNode.value : "";

          if (!diagramCode) return;

          // Replace the parent <pre> with <pre class="mermaid">
          // containing just the diagram code
          if (parent && typeof index === "number") {
            const grandparent = (parent as any).parent;

            // Transform the <pre> element
            parent.properties = {
              ...parent.properties,
              className: ["mermaid"],
            };

            // Replace children with just the diagram text
            parent.children = [
              {
                type: "text",
                value: diagramCode.trim(),
              },
            ];
          }
        });
      };
    },

    script: `
<script type="module">
  import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@${DEFAULT_MERMAID_VERSION}/dist/mermaid.esm.min.mjs';
  mermaid.initialize(${JSON.stringify(mermaidConfig)});
</script>
`,

    css: `
/* Mermaid diagram styling */
pre.mermaid {
  background: transparent;
  border: none;
  text-align: center;
}
`,
  };
}

/**
 * Get the mermaid initialization script for custom setups
 */
export function getMermaidScript(options: MermaidOptions = {}): string {
  const { theme = "default", config = {} } = options;

  const mermaidConfig = {
    startOnLoad: true,
    theme,
    ...config,
  };

  return `
import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@${DEFAULT_MERMAID_VERSION}/dist/mermaid.esm.min.mjs';
mermaid.initialize(${JSON.stringify(mermaidConfig)});
`;
}
