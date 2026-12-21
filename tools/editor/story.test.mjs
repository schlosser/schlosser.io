import { test } from "node:test";
import assert from "node:assert/strict";
import { getSchema } from "@tiptap/core";
import { EditorState } from "@tiptap/pm/state";
import { undo, redo, history } from "@tiptap/pm/history";
import { extensions, photoAction } from "./story.js";
import { moveGroup } from "./groups.js";
import { compile, read, write } from "./document.mjs";

const schema = getSchema(extensions({}));
const set = `<Photos id="tiles" sizes="large small">
    ![](./a.jpg)
    ![](./b.jpg)

    ![](./c.jpg)
    ![](./d.jpg)
    ![](./e.jpg)

    <Caption><strong>Tiles</strong> in <a href="/travel/">Seville</a>.</Caption>
  </Photos>`;
const header = "---\nimageRoot: travel/example\n---\n\n";
const story =
  header + "Start.\n\n<section>\n  " + set + "\n</section>\n\nEnd.\n";
const other =
  "<Photos>\n    ![](./f.jpg)\n\n    <Caption>Fountain.</Caption>\n  </Photos>";

function editorFor(source = story) {
  const base = read(source);
  const editor = {
    state: EditorState.create({
      doc: schema.nodeFromJSON(base.doc),
      plugins: [history()],
    }),
    view: {
      dispatch(tr) {
        editor.state = editor.state.apply(tr);
      },
    },
  };
  function groups() {
    const photos = [];
    editor.state.doc.descendants((node, pos) => {
      if (node.type.name === "photos") photos.push({ node, pos });
    });
    return photos;
  }
  function action(r, c, action) {
    const focused = { ...groups()[0], r, c };
    photoAction({ focused, editor, render() {} }, action);
  }
  const mdx = () =>
    write(base, base.meta, JSON.parse(JSON.stringify(editor.state.doc)));
  return { editor, groups, action, mdx };
}

test("split anywhere in a pair or triple, including the first photo and the row boundary", () => {
  for (const [r, c, length] of [
    [0, 0, 1],
    [0, 1, 1],
    [1, 0, 2],
    [1, 1, 3],
    [1, 2, 4],
  ]) {
    const { editor, action, groups, mdx } = editorFor();
    const { node } = groups()[0];
    action(r, c, "split group");
    const [a, b] = groups().map((i) => i.node);
    assert.equal(a.attrs.rows.flat().length, length);
    assert.equal(a.attrs.photoId, "tiles");
    assert.equal(b.attrs.photoId, null);
    assert.ok(node.content.eq(a.content));
    assert.equal(b.content.size, 0);
    assert.deepEqual(compile(mdx()).photos, compile(story).photos);
    assert.equal(mdx().match(/<Caption>/g).length, 1);
    assert.equal(mdx().match(/<section>/g).length, 1);
    assert.ok(undo(editor.state, editor.view.dispatch));
    assert.equal(mdx(), story);
    assert.ok(redo(editor.state, editor.view.dispatch));
    assert.equal(groups().length, 2);
  }
});

test("an explicit split after a selected photo divides the exact row and preserves later widths", () => {
  const { action, groups, mdx } = editorFor();
  action(0, 0, "split after");
  assert.deepEqual(
    groups().map(({ node }) => node.attrs.rows.map((r) => r.length)),
    [[1], [1, 3]],
  );
  assert.deepEqual(
    groups().map(({ node }) => node.attrs.sizes),
    ["xl", "xl small"],
  );
  assert.equal(compile(mdx()).photos.length, 5);
});

test("deletion can empty a captioned section and undo restores the group in one step", () => {
  const { editor, action, mdx } = editorFor(story.replace(set, other));
  action(0, 0, "remove");
  assert.equal(mdx(), header + "Start.\n\nEnd.\n");
  assert.ok(undo(editor.state, editor.view.dispatch));
  assert.equal(mdx(), story.replace(set, other));
});

test("moving a whole group across prose preserves both captions, photo IDs and exact source", () => {
  const source = story + "\n<section>\n  " + other + "\n</section>\n";
  const { editor, groups, mdx } = editorFor(source);
  const [from, dest] = groups();
  const node = from.node;
  assert.equal(moveGroup(editor.state, from.pos, from.pos), undefined);
  const moved = moveGroup(
    editor.state,
    from.pos,
    dest.pos + dest.node.nodeSize,
  );
  editor.view.dispatch(moved.tr);
  assert.equal(groups()[1].node, node);
  const saved = mdx();
  assert.ok(saved.includes(other));
  assert.ok(saved.includes(set));
  assert.ok(saved.indexOf("End.") < saved.indexOf(other));
  assert.ok(saved.indexOf(other) < saved.indexOf(set));
  assert.equal(compile(saved).photos.length, 6);
  assert.ok(undo(editor.state, editor.view.dispatch));
  assert.equal(mdx(), source);
  assert.ok(redo(editor.state, editor.view.dispatch));
  assert.equal(mdx(), saved);
});
