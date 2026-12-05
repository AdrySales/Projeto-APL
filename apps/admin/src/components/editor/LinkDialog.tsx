import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '../ui/Button';
import { TextInput } from '../ui/Field';
import { Modal } from '../ui/Modal';

interface LinkDialogProps {
  open: boolean;
  initialUrl: string;
  onClose: () => void;
  /** URL vazia = remover o link. */
  onSave: (url: string) => void;
}

/** Normaliza o endereço digitado: "site.com" → "https://site.com". */
export function normalizeUrl(raw: string): string {
  const v = raw.trim();
  if (!v) return '';
  if (/^(https?:\/\/|mailto:|\/|#)/i.test(v)) return v;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return `mailto:${v}`;
  return `https://${v}`;
}

export function LinkDialog({ open, initialUrl, onClose, onSave }: LinkDialogProps) {
  const [url, setUrl] = useState(initialUrl);
  useEffect(() => {
    if (open) setUrl(initialUrl);
  }, [open, initialUrl]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    e.stopPropagation(); // não envia o formulário da página
    onSave(normalizeUrl(url));
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={initialUrl ? 'Editar link' : 'Inserir link'} size="sm">
      <form onSubmit={submit} className="stack">
        <TextInput
          label="Endereço (URL)"
          help="Ex.: https://www.palmares.pe.gov.br — deixe em branco para remover o link."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          autoFocus
          inputMode="url"
          placeholder="https://"
        />
        <div className="modal__inline-actions">
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="primary" icon="check">
            {url.trim() ? 'Aplicar link' : 'Remover link'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
