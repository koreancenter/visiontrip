import { Extension } from '@tiptap/core';
import { getHTMLFromFragment } from '@tiptap/core';
import { Fragment } from '@tiptap/pm/model';
import { Paragraph } from '@tiptap/extension-paragraph';
import { Heading } from '@tiptap/extension-heading';
import { Blockquote } from '@tiptap/extension-blockquote';
import { defaultMarkdownSerializer } from 'prosemirror-markdown';

export interface IndentOptions {
  types: string[];
  minLevel: number;
  maxLevel: number;
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    indent: {
      indent: () => ReturnType;
      outdent: () => ReturnType;
      setIndent: (level: number) => ReturnType;
      toggleFirstLineIndent: () => ReturnType;
      toggleHangingIndent: () => ReturnType;
    };
  }
}

const TARGET_TYPES = ['paragraph', 'heading', 'blockquote'];

function hasRichBlockAttrs(node: any): boolean {
  const attrs = node.attrs || {};
  return Boolean(
    (attrs.indent && attrs.indent > 0) ||
      attrs.firstLineIndent ||
      attrs.hangingIndent ||
      (attrs.textAlign && attrs.textAlign !== 'left')
  );
}

function serializeNodeWithAttrCheck(
  state: any,
  node: any,
  parent: any,
  index: number,
  fallback: (state: any, node: any, parent: any, index: number) => void
) {
  if (hasRichBlockAttrs(node)) {
    const html = getHTMLFromFragment(Fragment.from(node), node.type.schema);
    state.write(html);
    state.closeBlock(node);
    return;
  }
  fallback(state, node, parent, index);
}

/**
 * Extended Paragraph/Heading/Blockquote nodes that preserve ISO indent, first-line,
 * hanging indent, and text-align attributes seamlessly when serialized via tiptap-markdown.
 */
export const RichParagraph = Paragraph.extend({
  addStorage() {
    return {
      markdown: {
        serialize: (state: any, node: any, parent: any, index: number) =>
          serializeNodeWithAttrCheck(
            state,
            node,
            parent,
            index,
            defaultMarkdownSerializer.nodes.paragraph
          ),
        parse: {},
      },
    };
  },
});

export const RichHeading = Heading.extend({
  addStorage() {
    return {
      markdown: {
        serialize: (state: any, node: any, parent: any, index: number) =>
          serializeNodeWithAttrCheck(
            state,
            node,
            parent,
            index,
            defaultMarkdownSerializer.nodes.heading
          ),
        parse: {},
      },
    };
  },
});

export const RichBlockquote = Blockquote.extend({
  addStorage() {
    return {
      markdown: {
        serialize: (state: any, node: any, parent: any, index: number) =>
          serializeNodeWithAttrCheck(
            state,
            node,
            parent,
            index,
            defaultMarkdownSerializer.nodes.blockquote
          ),
        parse: {},
      },
    };
  },
});

/**
 * International-standard indentation extension (ISO / Word / Korean official document standard).
 * - Block Indent / Outdent (`data-indent="1..6"`, 2rem on screen / 10mm on A4 print)
 * - First-Line Indent (`data-first-line="true"`, 2em on screen / 10mm on A4 print)
 * - Hanging Indent (`data-hanging="true"`, padding-left + negative text-indent for numbered items)
 * - Keyboard: Tab / Shift+Tab (navigates tables, sinks/lifts lists, or indents/outdents blocks)
 *             Ctrl/Cmd+] and Ctrl/Cmd+[ for block indent/outdent anywhere outside tables.
 */
export const IndentExtension = Extension.create<IndentOptions>({
  name: 'indent',

  addOptions() {
    return {
      types: TARGET_TYPES,
      minLevel: 0,
      maxLevel: 6,
    };
  },

  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          indent: {
            default: 0,
            parseHTML: (element) => {
              const raw = element.getAttribute('data-indent');
              const parsed = raw ? parseInt(raw, 10) : 0;
              return Number.isFinite(parsed) && parsed > 0
                ? Math.min(this.options.maxLevel, parsed)
                : 0;
            },
            renderHTML: (attributes) => {
              if (!attributes.indent || attributes.indent <= 0) {
                return {};
              }
              return { 'data-indent': String(attributes.indent) };
            },
          },
          firstLineIndent: {
            default: false,
            parseHTML: (element) => element.getAttribute('data-first-line') === 'true',
            renderHTML: (attributes) => {
              if (!attributes.firstLineIndent) {
                return {};
              }
              return { 'data-first-line': 'true' };
            },
          },
          hangingIndent: {
            default: false,
            parseHTML: (element) => element.getAttribute('data-hanging') === 'true',
            renderHTML: (attributes) => {
              if (!attributes.hangingIndent) {
                return {};
              }
              return { 'data-hanging': 'true' };
            },
          },
        },
      },
    ];
  },

  addCommands() {
    const updateBlocks =
      (updater: (node: any) => Record<string, any> | null) =>
      ({ state, tr, dispatch }: any) => {
        const { selection } = state;
        let changed = false;
        state.doc.nodesBetween(selection.from, selection.to, (node: any, pos: number) => {
          if (!this.options.types.includes(node.type.name)) return;
          const nextAttrs = updater(node);
          if (nextAttrs) {
            tr.setNodeMarkup(pos, undefined, { ...node.attrs, ...nextAttrs });
            changed = true;
          }
        });
        if (changed && dispatch) {
          dispatch(tr);
        }
        return changed;
      };

    return {
      indent: () =>
        updateBlocks((node) => {
          const current = node.attrs.indent || 0;
          if (current >= this.options.maxLevel) return null;
          return { indent: current + 1 };
        }),
      outdent: () =>
        updateBlocks((node) => {
          const current = node.attrs.indent || 0;
          if (current <= this.options.minLevel) return null;
          return { indent: current - 1 };
        }),
      setIndent: (level: number) =>
        updateBlocks(() => ({
          indent: Math.max(this.options.minLevel, Math.min(this.options.maxLevel, level)),
        })),
      toggleFirstLineIndent: () =>
        updateBlocks((node) => {
          const next = !node.attrs.firstLineIndent;
          return {
            firstLineIndent: next,
            hangingIndent: next ? false : node.attrs.hangingIndent,
          };
        }),
      toggleHangingIndent: () =>
        updateBlocks((node) => {
          const next = !node.attrs.hangingIndent;
          return {
            hangingIndent: next,
            firstLineIndent: next ? false : node.attrs.firstLineIndent,
          };
        }),
    };
  },

  addKeyboardShortcuts() {
    return {
      Tab: () => {
        // Inside table -> let Table extension handle cell navigation
        if (this.editor.isActive('table')) {
          return this.editor.commands.goToNextCell();
        }
        // Inside list item -> nest list item
        if (this.editor.isActive('taskItem')) {
          return this.editor.commands.sinkListItem('taskItem');
        }
        if (this.editor.isActive('listItem')) {
          return this.editor.commands.sinkListItem('listItem');
        }
        return this.editor.commands.indent();
      },
      'Shift-Tab': () => {
        if (this.editor.isActive('table')) {
          return this.editor.commands.goToPreviousCell();
        }
        if (this.editor.isActive('taskItem')) {
          return this.editor.commands.liftListItem('taskItem');
        }
        if (this.editor.isActive('listItem')) {
          return this.editor.commands.liftListItem('listItem');
        }
        return this.editor.commands.outdent();
      },
      'Mod-]': () => this.editor.commands.indent(),
      'Mod-[': () => this.editor.commands.outdent(),
    };
  },
});
