import { indentUnit } from '@codemirror/language';
import { basicSetup } from 'codemirror';
import { EditorView, keymap } from '@codemirror/view';
import { EditorState } from '@codemirror/state';
import { indentWithTab } from '@codemirror/commands';
import { oneDark } from '@codemirror/theme-one-dark';
import { python } from '@codemirror/lang-python';
import { javascript } from '@codemirror/lang-javascript';
import { java } from '@codemirror/lang-java';
import { cpp } from '@codemirror/lang-cpp';
const modes = { python, cpp, c: cpp, javascript, typescript: () => javascript({ typescript: true }), java };
window.mountEditor = (textarea, slug, prefs) => {
  const editor = new EditorView({
    parent: textarea.parentElement,
    doc: textarea.value,
    extensions: [
      basicSetup,
      oneDark,
      modes[slug](),
      ...(prefs.wrap ? [EditorView.lineWrapping] : []),
      EditorState.tabSize.of(prefs.indent),
      indentUnit.of(' '.repeat(prefs.indent)),
      EditorView.theme({ '&.cm-editor .cm-scroller': { fontSize: prefs.font + 'px' } }),
      keymap.of([indentWithTab]),
      EditorView.contentAttributes.of({ 'aria-label': 'Solution code' }),
      EditorState.changeFilter.of((t) => t.newDoc.length <= 30000),
      EditorView.updateListener.of((update) => {
        if (update.docChanged) textarea.value = update.state.doc.toString();
      }),
    ],
  });
  textarea.hidden = true;
  textarea.after(editor.dom);
  return editor;
};
