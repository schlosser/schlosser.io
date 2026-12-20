// Only edit leading whitespace on parsed photo elements. Blank lines define rows.
export default {
  meta: {
    type: "layout",
    fixable: "whitespace",
    schema: [],
    messages: { indent: "Expected {{count}} spaces of indentation." },
  },
  create(context) {
    const source = context.sourceCode;
    function align(node, count) {
      const { line, column } = node.loc.start;
      const prefix = source.lines[line - 1].slice(0, column);
      const expected = " ".repeat(count);
      if (prefix === expected || !/^[ \t]*$/.test(prefix)) return;
      const start = node.range[0];
      context.report({
        node,
        messageId: "indent",
        data: { count },
        fix: (fixer) =>
          fixer.replaceTextRange([start - column, start], expected),
      });
    }
    function indentChildren(element, base) {
      for (const child of element.children) {
        if (child.type === "JSXText" && !child.value.trim()) continue;
        if (
          child.type === "JSXElement" &&
          child.openingElement.name.name === "Caption"
        ) {
          indentChildren(child, base + 2);
        }
        align(child, base + 2);
      }
      if (element.closingElement) align(element.closingElement, base);
    }
    return {
      JSXElement(node) {
        if (node.openingElement.name.name !== "Photos") return;
        const { line, column } = node.loc.start;
        if (!/^ *$/.test(source.lines[line - 1].slice(0, column))) return;
        const parent = node.parent;
        const base =
          parent.type === "JSXElement" &&
          parent.openingElement.name.name === "section"
            ? parent.loc.start.column + 2
            : column;
        align(node, base);
        indentChildren(node, base);
      },
    };
  },
};
