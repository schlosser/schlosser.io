import { test } from "node:test";
import assert from "node:assert/strict";
import { ESLint } from "eslint";

test("fix photo indentation without changing rows, inline content or examples", async () => {
  const lint = new ESLint({ fix: true });
  const options = { filePath: "src/content/travel/example.mdx" };
  const before = `![](outside.jpg)

<Photos sizes="large">
![A](a.jpg)
 ![](b.jpg)

<Caption>
A **bold** caption.
</Caption>
 </Photos>

<Photos>
<Figure src="c.jpg" />

<Caption>Inline.</Caption>
</Photos>

\`\`\`mdx
<Photos>
![](sample.jpg)
</Photos>
\`\`\`
`;
  const expected = before
    .replace("![A]", "  ![A]")
    .replace(" ![](b", "  ![](b")
    .replace("<Caption>\nA", "  <Caption>\n    A")
    .replace("\n</Caption>\n </Photos>", "\n  </Caption>\n</Photos>")
    .replace("<Figure", "  <Figure")
    .replace("<Caption>Inline", "  <Caption>Inline");
  const [result] = await lint.lintText(before, options);
  assert.equal(result.output, expected);
  assert.deepEqual(result.messages, []);
  const [again] = await lint.lintText(expected, options);
  assert.equal(again.output, undefined);
});

test("indent Photos and Markdown images relative to an explicit section", async () => {
  const lint = new ESLint({ fix: true });
  const [result] = await lint.lintText(
    "Prose.\n\n<section>\n<Photos>\n  ![](one.jpg)\n</Photos>\n</section>\n",
    { filePath: "src/content/travel/example.mdx" },
  );
  assert.equal(
    result.output,
    "Prose.\n\n<section>\n  <Photos>\n    ![](one.jpg)\n  </Photos>\n</section>\n",
  );
});
