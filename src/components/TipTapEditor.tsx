import { useCallback, useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Highlight from '@tiptap/extension-highlight';
import { TextStyle } from '@tiptap/extension-text-style';
import { BulletList } from '@tiptap/extension-list/bullet-list';
import { OrderedList } from '@tiptap/extension-list/ordered-list';
import { ListItem } from '@tiptap/extension-list/item';
import { Extension } from '@tiptap/core';
import type { FC, ChangeEvent } from 'react';

const FontSize = Extension.create({
  name: 'fontSize',
  addOptions() {
    return {
      types: ['textStyle'],
    };
  },
  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          fontSize: {
            default: null,
            parseHTML: (element) => element.style.fontSize,
            renderHTML: (attributes) => {
              if (!attributes.fontSize) {
                return {};
              }
              return {
                style: `font-size: ${attributes.fontSize}`,
              };
            },
          },
        },
      },
    ];
  },
  addCommands() {
    return {
      setFontSize:
        (fontSize: string) =>
        ({ commands }) => {
          return commands.setMark('textStyle', { fontSize });
        },
      unsetFontSize:
        () =>
        ({ commands }) => {
          return commands.unsetMark('textStyle');
        },
    };
  },
});

export const TipTapEditor: FC = () => {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        bulletList: false,
        orderedList: false,
      }),
      BulletList.configure({
        keepMarks: true,
        keepAttributes: false,
        HTMLAttributes: {
          class: 'list-disc ml-4',
        },
      }),
      OrderedList.configure({
        keepMarks: true,
        keepAttributes: false,
        HTMLAttributes: {
          class: 'list-decimal ml-4',
        },
      }),
      ListItem,
      Highlight.configure({
        multicolor: true,
      }),
      TextStyle,
      FontSize,
    ],
    content: '',
    editorProps: {
      attributes: {
        class: 'min-h-[200px] p-4 focus:outline-none text-black list-disc ml-4',
        style: 'list-style-type: disc;',
      },
    },
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fontSize, setFontSize] = useState('16px');

  const handleBulletList = useCallback(() => {
    if (!editor) return;
    
    const { from, to } = editor.state.selection;
    const hasSelection = from !== to;
    
    if (hasSelection) {
      editor.chain().focus().wrapInList('bulletList').run();
    } else {
      editor.chain().focus().insertContent('<ul><li>&nbsp;</li></ul>').run();
    }
  }, [editor]);

  const handleOrderedList = useCallback(() => {
    if (!editor) return;
    
    const { from, to } = editor.state.selection;
    const hasSelection = from !== to;
    
    if (hasSelection) {
      editor.chain().focus().wrapInList('orderedList').run();
    } else {
      editor.chain().focus().insertContent('<ol><li>&nbsp;</li></ol>').run();
    }
  }, [editor]);

  const handleFontSizeChange = useCallback(
    (e: ChangeEvent<HTMLSelectElement>) => {
      const size = e.target.value;
      setFontSize(size);
      editor?.chain().focus().setFontSize(size).run();
    },
    [editor],
  );

  const handleExport = useCallback(() => {
    if (!editor) return;

    const html = editor.getHTML();
    const markdown = html
      .replace(/<h1>(.*?)<\/h1>/gi, '# $1\n\n')
      .replace(/<h2>(.*?)<\/h2>/gi, '## $1\n\n')
      .replace(/<h3>(.*?)<\/h3>/gi, '### $1\n\n')
      .replace(/<strong>(.*?)<\/strong>/gi, '**$1**')
      .replace(/<b>(.*?)<\/b>/gi, '**$1**')
      .replace(/<em>(.*?)<\/em>/gi, '*$1*')
      .replace(/<i>(.*?)<\/i>/gi, '*$1*')
      .replace(/<mark>(.*?)<\/mark>/gi, '==$1==')
      .replace(/<ul>/gi, '')
      .replace(/<\/ul>/gi, '\n')
      .replace(/<ol>/gi, '')
      .replace(/<\/ol>/gi, '\n')
      .replace(/<li>(.*?)<\/li>/gi, '- $1\n')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<p>(.*?)<\/p>/gi, '$1\n\n')
      .replace(
        /<span style="font-size: (\d+)px">(.*?)<\/span>/gi,
        '{size=$1}$2{/size}',
      )
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'editor-content.md';
    a.click();
    URL.revokeObjectURL(url);
  }, [editor]);

  const handleFileImport = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file || !editor) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const content = event.target?.result as string;
          const parsed = JSON.parse(content);
          editor.commands.setContent(parsed);
        } catch {
          alert('Failed to import file');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    },
    [editor],
  );

  if (!editor) {
    return null;
  }

  const buttonClass = (isActive: boolean, disabled?: boolean) => {
    const base =
      'w-8 h-8 flex items-center justify-center text-sm rounded border transition-colors';
    if (disabled) {
      return `${base} bg-gray-300 border-gray-300 text-gray-500 cursor-not-allowed`;
    }
    if (isActive) {
      return `${base} bg-black text-white border-black hover:bg-gray-800`;
    }
    return `${base} bg-white border border-black hover:bg-gray-100`;
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-1 p-2 bg-gray-100 border-b border-gray-300 rounded-t-lg">
        <button
          type="button"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          className={buttonClass(false, !editor.can().undo())}
          title="Undo"
        >
          ↩
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          className={buttonClass(false, !editor.can().redo())}
          title="Redo"
        >
          ↪
        </button>
        <div className="w-px h-6 bg-gray-400 mx-1" />
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={buttonClass(editor.isActive('bold'))}
          title="Bold"
        >
          B
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={buttonClass(editor.isActive('italic'))}
          title="Italic"
        >
          I
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHighlight().run()}
          className={buttonClass(editor.isActive('highlight'))}
          title="Highlight"
        >
          H
        </button>
        <div className="w-px h-6 bg-gray-400 mx-1" />
        <select
          value={fontSize}
          onChange={handleFontSizeChange}
          className="px-2 py-1 text-sm text-black bg-white border border-black rounded h-8"
        >
          <option value="12px">12</option>
          <option value="14px">14</option>
          <option value="16px">16</option>
          <option value="18px">18</option>
          <option value="20px">20</option>
          <option value="24px">24</option>
          <option value="32px">32</option>
        </select>
        <div className="w-px h-6 bg-gray-400 mx-1" />
        <button
          type="button"
          onClick={handleBulletList}
          className={buttonClass(editor.isActive('bulletList'))}
          title="Bullet List"
        >
          •
        </button>
        <button
          type="button"
          onClick={handleOrderedList}
          className={buttonClass(editor.isActive('orderedList'))}
          title="Numbered List"
        >
          1.
        </button>
        <div className="w-px h-6 bg-gray-400 mx-1" />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-8 h-8 flex items-center justify-center text-sm bg-white border border-black rounded hover:bg-gray-100"
          title="Import"
        >
          ↓
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileImport}
          className="hidden"
        />
        <button
          type="button"
          onClick={handleExport}
          className="w-8 h-8 flex items-center justify-center text-sm bg-white border border-black rounded hover:bg-gray-100"
          title="Export (Markdown)"
        >
          ↑
        </button>
      </div>
      <div className="border border-gray-300 rounded-b-lg overflow-hidden">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
};
