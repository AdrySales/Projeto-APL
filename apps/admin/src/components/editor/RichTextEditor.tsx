import { useEffect, useId, useState, type ReactNode } from 'react';
import type { Media } from '@apl/shared';
import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import { Icon, type IconName } from '../ui/Icon';
import { MediaPicker } from '../media/MediaPicker';
import { LinkDialog } from './LinkDialog';

interface RichTextEditorProps {
  label: ReactNode;
  help?: ReactNode;
  error?: string;
  value: string;
  onChange: (html: string) => void;
  onBlur?: () => void;
}

/**
 * Insere um link para um documento da biblioteca (PDF, Word...).
 * Com texto selecionado, o texto vira o link; senão, insere a descrição (ou o nome do arquivo) como link.
 */
function insertDocumentLink(editor: Editor, doc: Media) {
  const href = doc.url;
  const chain = editor.chain().focus();
  if (!editor.state.selection.empty) {
    chain.setLink({ href }).run();
    return;
  }
  const text = doc.alt.trim() || doc.originalName;
  chain
    .insertContent([
      { type: 'text', text, marks: [{ type: 'link', attrs: { href } }] },
      { type: 'text', text: ' ' },
    ])
    .run();
}

/** Editor de texto visual (negrito, títulos, listas, links, imagens, documentos…) que produz HTML. */
export function RichTextEditor({ label, help, error, value, onChange, onBlur }: RichTextEditorProps) {
  const id = useId();
  const [linkOpen, setLinkOpen] = useState(false);
  const [imageOpen, setImageOpen] = useState(false);
  const [docOpen, setDocOpen] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        code: false,
        codeBlock: false,
        link: {
          openOnClick: false,
          autolink: true,
          defaultProtocol: 'https',
          HTMLAttributes: { rel: 'noopener noreferrer' },
        },
      }),
      Image.configure({ inline: false }),
    ],
    content: value || '',
    editorProps: {
      attributes: {
        class: 'rte__content prose',
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-labelledby': `${id}-label`,
        ...(help ? { 'aria-describedby': `${id}-help` } : {}),
      },
    },
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? '' : e.getHTML()),
    onBlur: () => onBlur?.(),
  });

  // Conteúdo trocado de fora (ex.: notícia carregada da API).
  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    const current = editor.isEmpty ? '' : editor.getHTML();
    if ((value || '') !== current) editor.commands.setContent(value || '', { emitUpdate: false });
  }, [editor, value]);

  return (
    <div className={['field rte', error && 'field--error'].filter(Boolean).join(' ')}>
      <span id={`${id}-label`} className="field__label">
        {label}
      </span>
      {editor && <Toolbar editor={editor} onLink={() => setLinkOpen(true)} onImage={() => setImageOpen(true)} onDocument={() => setDocOpen(true)} />}
      <EditorContent editor={editor} className="rte__area" />
      {help && (
        <p id={`${id}-help`} className="field__help">
          {help}
        </p>
      )}
      {error && (
        <p className="field__error" role="alert">
          {error}
        </p>
      )}
      {editor && (
        <>
          <LinkDialog
            open={linkOpen}
            initialUrl={(editor.getAttributes('link').href as string | undefined) ?? ''}
            onClose={() => setLinkOpen(false)}
            onSave={(url) => {
              const chain = editor.chain().focus();
              if (!url) chain.extendMarkRange('link').unsetLink().run();
              else if (editor.state.selection.empty && !editor.isActive('link'))
                chain.insertContent({ type: 'text', text: url, marks: [{ type: 'link', attrs: { href: url } }] }).run();
              else chain.extendMarkRange('link').setLink({ href: url }).run();
            }}
          />
          <MediaPicker
            open={imageOpen}
            onClose={() => setImageOpen(false)}
            title="Inserir imagem no texto"
            onSelect={([m]) => {
              if (m) editor.chain().focus().setImage({ src: m.url, alt: m.alt, title: m.caption || undefined }).run();
            }}
          />
          <MediaPicker
            open={docOpen}
            kind="document"
            onClose={() => setDocOpen(false)}
            title="Inserir documento no texto"
            onSelect={([m]) => {
              if (m) insertDocumentLink(editor, m);
            }}
          />
        </>
      )}
    </div>
  );
}

interface ToolbarProps {
  editor: Editor;
  onLink: () => void;
  onImage: () => void;
  onDocument: () => void;
}

function Toolbar({ editor, onLink, onImage, onDocument }: ToolbarProps) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive('bold'),
      italic: e.isActive('italic'),
      underline: e.isActive('underline'),
      strike: e.isActive('strike'),
      h2: e.isActive('heading', { level: 2 }),
      h3: e.isActive('heading', { level: 3 }),
      bullet: e.isActive('bulletList'),
      ordered: e.isActive('orderedList'),
      quote: e.isActive('blockquote'),
      link: e.isActive('link'),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });
  const c = () => editor.chain().focus();

  return (
    <div className="rte__toolbar" role="toolbar" aria-label="Formatação do texto">
      <Group>
        <Tool label="Negrito (Ctrl+B)" text="B" bold active={s.bold} onClick={() => c().toggleBold().run()} />
        <Tool label="Itálico (Ctrl+I)" text="I" italic active={s.italic} onClick={() => c().toggleItalic().run()} />
        <Tool label="Sublinhado (Ctrl+U)" text="U" underline active={s.underline} onClick={() => c().toggleUnderline().run()} />
        <Tool label="Tachado" text="S" strike active={s.strike} onClick={() => c().toggleStrike().run()} />
      </Group>
      <Group>
        <Tool label="Título de seção" text="Título" active={s.h2} onClick={() => c().toggleHeading({ level: 2 }).run()} />
        <Tool label="Subtítulo" text="Subtítulo" active={s.h3} onClick={() => c().toggleHeading({ level: 3 }).run()} />
      </Group>
      <Group>
        <Tool label="Lista com marcadores" icon="list" active={s.bullet} onClick={() => c().toggleBulletList().run()} />
        <Tool label="Lista numerada" icon="orderedList" active={s.ordered} onClick={() => c().toggleOrderedList().run()} />
        <Tool label="Citação" icon="quote" active={s.quote} onClick={() => c().toggleBlockquote().run()} />
        <Tool label="Linha divisória" icon="minus" onClick={() => c().setHorizontalRule().run()} />
      </Group>
      <Group>
        <Tool label={s.link ? 'Editar link' : 'Inserir link'} icon="link" active={s.link} onClick={onLink} />
        <Tool label="Remover link" icon="unlink" disabled={!s.link} onClick={() => c().extendMarkRange('link').unsetLink().run()} />
        <Tool label="Inserir imagem da biblioteca" icon="image" onClick={onImage} />
        <Tool label="Inserir documento (PDF, Word…)" icon="file" onClick={onDocument} />
      </Group>
      <Group>
        <Tool label="Desfazer (Ctrl+Z)" icon="undo" disabled={!s.canUndo} onClick={() => c().undo().run()} />
        <Tool label="Refazer (Ctrl+Y)" icon="redo" disabled={!s.canRedo} onClick={() => c().redo().run()} />
      </Group>
    </div>
  );
}

function Group({ children }: { children: ReactNode }) {
  return <div className="rte__group">{children}</div>;
}

interface ToolProps {
  label: string;
  icon?: IconName;
  text?: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
}

function Tool({ label, icon, text, bold, italic, underline, strike, active, disabled, onClick }: ToolProps) {
  return (
    <button
      type="button"
      className={['rte__btn', active && 'is-active', text && !icon && text.length > 1 && 'rte__btn--text'].filter(Boolean).join(' ')}
      aria-label={label}
      title={label}
      aria-pressed={active === undefined ? undefined : active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault() /* mantém a seleção no editor */}
      onClick={onClick}
    >
      {icon ? (
        <Icon name={icon} size={17} />
      ) : (
        <span
          aria-hidden="true"
          style={{
            fontWeight: bold ? 700 : 600,
            fontStyle: italic ? 'italic' : undefined,
            textDecoration: underline ? 'underline' : strike ? 'line-through' : undefined,
          }}
        >
          {text}
        </span>
      )}
    </button>
  );
}
