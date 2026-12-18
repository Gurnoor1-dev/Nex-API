"use client";

import { CodeBlock, createShikiAdapter } from "@chakra-ui/react";
import type { HighlighterGeneric } from "shiki";

const adapter = createShikiAdapter<HighlighterGeneric<any, any>>({
  theme: { light: "github-light", dark: "github-dark" },
  async load() {
    const { createHighlighter } = await import("shiki");
    return createHighlighter({
      langs: ["bash", "json", "typescript", "tsx"],
      themes: ["github-dark", "github-light"],
    });
  },
});

export function CodeSnippet({
  code,
  language = "bash",
  title = "Example",
  highlightLines = [],
  focusedLineNumbers = [],
}: {
  code: string;
  language?: string;
  title?: string;
  highlightLines?: number[];
  focusedLineNumbers?: number[];
}) {
  return (
    <CodeBlock.AdapterProvider value={adapter}>
      <CodeBlock.Root
        code={code}
        language={language}
        meta={{ showLineNumbers: true, highlightLines, focusedLineNumbers, colorScheme: "dark" }}
        borderRadius="xl"
        overflow="hidden"
      >
        <CodeBlock.Header>
          <CodeBlock.Title>{title}</CodeBlock.Title>
          <CodeBlock.Control>
            <CodeBlock.CopyTrigger/>
            <CodeBlock.CollapseTrigger/>
          </CodeBlock.Control>
        </CodeBlock.Header>
        <CodeBlock.Content>
          <CodeBlock.Code>
            <CodeBlock.CodeText/>
          </CodeBlock.Code>
        </CodeBlock.Content>
      </CodeBlock.Root>
    </CodeBlock.AdapterProvider>
  );
}
