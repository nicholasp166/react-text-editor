/*
NO LONGER BEING USED BUT KEEPING CODE HERE ANYWAYS

import { useCallback, useEffect, useRef, useState } from 'react';
import type { FC, ChangeEvent } from 'react';
import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import { ListPlugin } from '@lexical/react/LexicalListPlugin';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { LexicalErrorBoundary as LexErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import {
  $getRoot,
  $createParagraphNode,
  $createTextNode,
  $getSelection,
  $isRangeSelection,
} from 'lexical';
import {
  ListNode,
  ListItemNode,
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
} from '@lexical/list';
import { MarkNode, $createMarkNode } from '@lexical/mark';
import { $convertToMarkdownString, TRANSFORMERS } from '@lexical/markdown';
import { FORMAT_TEXT_COMMAND, UNDO_COMMAND, REDO_COMMAND } from 'lexical';

const theme = {
  paragraph: 'mb-2',
  list: {
    ul: 'list-disc ml-6',
    ol: 'list-decimal ml-6',
    listitem: 'mb-1',
  },
};

const ToolbarPlugin = () => {
  const [editor] = useLexicalComposerContext();
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [fontSize, setFontSize] = useState('16px');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);

  const [, forceUpdate] = useState(0);

  useEffect(() => {
    return editor.registerUpdateListener(({ editorState }) => {
      editorState.read(() => {
        const selection = $getSelection();
        if ($isRangeSelection(selection)) {
          setIsBold(selection.hasFormat('bold'));
          setIsItalic(selection.hasFormat('italic'));
        }
      });
      forceUpdate((n) => n + 1);
    });
  }, [editor]);

  const handleFontSizeChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const size = e.target.value;
    setFontSize(size);
    
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;
    
    const range = selection.getRangeAt(0);
    if (range.toString().length === 0) return;
    
    const span = document.createElement('span');
    span.style.fontSize = size;
    span.textContent = range.toString();
    
    range.deleteContents();
    range.insertNode(span);
  };

  const handleHighlight = useCallback(() => {
    editor.update(() => {
      const selection = $getSelection();
      if (!$isRangeSelection(selection)) return;
      
      const text = selection.getTextContent();
      if (!text) return;
      
      const anchorNode = selection.anchor.getNode();
      const parent = anchorNode.getParent();
      
      if (!parent) return;
      
      const markNode = $createMarkNode();
      const textNode = $createTextNode(text);
      markNode.append(textNode);
      
      parent.replace(markNode);
    });
  }, [editor]);

  const handleTab = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        editor.update(() => {
          const spaces = e.shiftKey ? '  ' : '    ';
          const textNode = $createTextNode(spaces);
          const paragraph = $createParagraphNode();
          paragraph.append(textNode);
          $getRoot().append(paragraph);
        });
      }
    },
    [editor],
  );

  useEffect(() => {
    const editable = editorRef.current;
    if (editable) {
      editable.addEventListener('keydown', handleTab);
      return () => editable.removeEventListener('keydown', handleTab);
    }
  }, [handleTab]);

  const handleExport = useCallback(() => {
    editor.update(() => {
      const markdown = $convertToMarkdownString(TRANSFORMERS);
      const blob = new Blob([markdown], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'editor-content.md';
      a.click();
      URL.revokeObjectURL(url);
    });
  }, [editor]);

  const handleFileImport = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        JSON.parse(content);
        editor.setEditorState(editor.parseEditorState(content));
      } catch {
        alert('Failed to import file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="flex flex-wrap items-center gap-1 p-2 bg-gray-100 border-b border-gray-300 rounded-t-lg">
      <button
        type="button"
        onClick={() => editor.dispatchCommand(UNDO_COMMAND, undefined)}
        className="w-8 h-8 flex items-center justify-center text-sm bg-gray-200 rounded hover:bg-gray-300"
        title="Undo"
      >
        ↩
      </button>
      <button
        type="button"
        onClick={() => editor.dispatchCommand(REDO_COMMAND, undefined)}
        className="w-8 h-8 flex items-center justify-center text-sm bg-gray-200 rounded hover:bg-gray-300"
        title="Redo"
      >
        ↪
      </button>
      <div className="w-px h-6 bg-gray-400 mx-1" />
      <button
        type="button"
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'bold')}
        className={`w-8 h-8 flex items-center justify-center text-sm font-bold rounded ${isBold ? 'bg-blue-500 text-white' : 'bg-gray-200 hover:bg-gray-300'}`}
        title="Bold"
      >
        B
      </button>
      <button
        type="button"
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'italic')}
        className={`w-8 h-8 flex items-center justify-center text-sm italic rounded ${isItalic ? 'bg-blue-500 text-white' : 'bg-gray-200 hover:bg-gray-300'}`}
        title="Italic"
      >
        I
      </button>
      <button
        type="button"
        onClick={handleHighlight}
        className="w-8 h-8 flex items-center justify-center text-sm font-semibold bg-yellow-200 rounded hover:bg-yellow-300"
        title="Highlight"
      >
        H
      </button>
      <div className="w-px h-6 bg-gray-400 mx-1" />
      <select
        value={fontSize}
        onChange={handleFontSizeChange}
        className="px-2 py-1 text-sm text-black bg-white border border-gray-300 rounded h-8"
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
        onClick={() => editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined)}
        className="w-8 h-8 flex items-center justify-center text-sm bg-gray-200 rounded hover:bg-gray-300"
        title="Bullet List"
      >
        •
      </button>
      <button
        type="button"
        onClick={() => editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined)}
        className="w-8 h-8 flex items-center justify-center text-sm bg-gray-200 rounded hover:bg-gray-300"
        title="Numbered List"
      >
        1.
      </button>
      <div className="w-px h-6 bg-gray-400 mx-1" />
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="w-8 h-8 flex items-center justify-center text-sm bg-green-600 text-white rounded hover:bg-green-700"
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
        className="w-8 h-8 flex items-center justify-center text-sm bg-purple-600 text-white rounded hover:bg-purple-700"
        title="Export (Markdown)"
      >
        ↑
      </button>
    </div>
  );
};

export const RichTextEditor: FC = () => {
  const initialConfig = {
    namespace: 'RichTextEditor',
    theme,
    nodes: [ListNode, ListItemNode, MarkNode],
    onError: (error: Error) => console.error(error),
  };

  return (
    <div>
      <LexicalComposer initialConfig={initialConfig}>
        <ToolbarPlugin />
        <div className="border border-gray-300 rounded-b-lg overflow-hidden">
          <RichTextPlugin
            contentEditable={
              <ContentEditable className="min-h-[200px] p-4 focus:outline-none text-black" />
            }
            ErrorBoundary={LexErrorBoundary}
          />
          <HistoryPlugin />
          <ListPlugin />
        </div>
      </LexicalComposer>
    </div>
  );
};
*/
