import { useState, type CSSProperties, type ReactNode } from 'react';
import { DndContext, KeyboardSensor, PointerSensor, TouchSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { MediaPicker } from './MediaPicker';
import { MediaThumb } from './MediaThumb';

interface GalleryFieldProps {
  label: ReactNode;
  help?: ReactNode;
  error?: string;
  value: string[];
  onChange: (ids: string[]) => void;
  max?: number;
}

/** Galeria: várias imagens, em ordem (arraste para reordenar). */
export function GalleryField({ label, help, error, value, onChange, max = 60 }: GalleryFieldProps) {
  const [open, setOpen] = useState(false);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    onChange(arrayMove(value, value.indexOf(String(active.id)), value.indexOf(String(over.id))));
  };

  const add = (ids: string[]) => {
    const next = [...value];
    for (const id of ids) if (!next.includes(id)) next.push(id);
    onChange(next.slice(0, max));
  };

  return (
    <div className={['field gallery-field', error && 'field--error'].filter(Boolean).join(' ')} role="group" aria-label={typeof label === 'string' ? label : undefined}>
      <span className="field__label">{label}</span>
      {value.length === 0 ? (
        <p className="gallery-field__empty">Nenhuma imagem na galeria.</p>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={value} strategy={rectSortingStrategy}>
            <ul className="gallery-field__grid">
              {value.map((id, index) => (
                <GalleryTile
                  key={id}
                  id={id}
                  index={index}
                  isFirst={index === 0}
                  isLast={index === value.length - 1}
                  onRemove={() => onChange(value.filter((v) => v !== id))}
                  onMove={(d) => onChange(arrayMove(value, index, index + d))}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}
      <div className="gallery-field__actions">
        <Button size="sm" icon="plus" onClick={() => setOpen(true)} disabled={value.length >= max}>
          Adicionar imagens
        </Button>
        {value.length > 0 && <span className="gallery-field__count">{value.length} {value.length === 1 ? 'imagem' : 'imagens'} · arraste para mudar a ordem</span>}
      </div>
      {help && <p className="field__help">{help}</p>}
      {error && (
        <p className="field__error" role="alert">
          {error}
        </p>
      )}
      <MediaPicker open={open} multiple onClose={() => setOpen(false)} onSelect={(list) => add(list.map((m) => m.id))} title="Adicionar imagens à galeria" />
    </div>
  );
}

interface TileProps {
  id: string;
  index: number;
  isFirst: boolean;
  isLast: boolean;
  onRemove: () => void;
  onMove: (delta: number) => void;
}

function GalleryTile({ id, index, isFirst, isLast, onRemove, onMove }: TileProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style: CSSProperties = { transform: CSS.Transform.toString(transform), transition };
  return (
    <li ref={setNodeRef} style={style} className={['gallery-tile', isDragging && 'is-dragging'].filter(Boolean).join(' ')}>
      <button type="button" ref={setActivatorNodeRef} className="gallery-tile__drag" aria-label={`Arrastar imagem ${index + 1}`} {...attributes} {...listeners}>
        <MediaThumb id={id} />
        <span className="gallery-tile__num">{index + 1}</span>
      </button>
      <div className="gallery-tile__bar">
        <button type="button" onClick={() => onMove(-1)} disabled={isFirst} aria-label={`Mover imagem ${index + 1} para a esquerda`} title="Mover para trás">
          <Icon name="chevronLeft" size={14} />
        </button>
        <button type="button" onClick={onRemove} aria-label={`Remover imagem ${index + 1} da galeria`} title="Remover da galeria">
          <Icon name="trash" size={14} />
        </button>
        <button type="button" onClick={() => onMove(1)} disabled={isLast} aria-label={`Mover imagem ${index + 1} para a direita`} title="Mover para frente">
          <Icon name="chevronRight" size={14} />
        </button>
      </div>
    </li>
  );
}
