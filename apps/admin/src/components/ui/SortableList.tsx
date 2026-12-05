import type { CSSProperties, ReactNode } from 'react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Icon } from './Icon';

interface SortableListProps<T extends { id: string }> {
  items: T[];
  /** Recebe os ids na nova ordem. */
  onReorder: (ids: string[]) => void;
  renderItem: (item: T, index: number) => ReactNode;
  /** Nome do item para os rótulos acessíveis (ex.: "membro"). */
  itemName?: (item: T) => string;
  disabled?: boolean;
}

/**
 * Lista ordenável: arraste pela alça (mouse, toque ou teclado: Espaço + setas)
 * ou use os botões "subir"/"descer".
 */
export function SortableList<T extends { id: string }>({ items, onReorder, renderItem, itemName, disabled }: SortableListProps<T>) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const ids = items.map((i) => i.id);

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = ids.indexOf(String(active.id));
    const to = ids.indexOf(String(over.id));
    if (from < 0 || to < 0) return;
    onReorder(arrayMove(ids, from, to));
  };

  const move = (index: number, delta: number) => {
    const to = index + delta;
    if (to < 0 || to >= ids.length) return;
    onReorder(arrayMove(ids, index, to));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
      accessibility={{
        screenReaderInstructions: {
          draggable: 'Para mover, pressione Espaço, use as setas e pressione Espaço novamente para soltar. Esc cancela.',
        },
      }}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ul className="sortable">
          {items.map((item, index) => (
            <SortableRow
              key={item.id}
              id={item.id}
              name={itemName?.(item) ?? `item ${index + 1}`}
              disabled={disabled}
              isFirst={index === 0}
              isLast={index === items.length - 1}
              onUp={() => move(index, -1)}
              onDown={() => move(index, 1)}
            >
              {renderItem(item, index)}
            </SortableRow>
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}

interface RowProps {
  id: string;
  name: string;
  disabled?: boolean;
  isFirst: boolean;
  isLast: boolean;
  onUp: () => void;
  onDown: () => void;
  children: ReactNode;
}

function SortableRow({ id, name, disabled, isFirst, isLast, onUp, onDown, children }: RowProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id, disabled });
  const style: CSSProperties = { transform: CSS.Transform.toString(transform), transition };
  return (
    <li ref={setNodeRef} style={style} className={['sortable__row', isDragging && 'is-dragging'].filter(Boolean).join(' ')}>
      <button
        type="button"
        ref={setActivatorNodeRef}
        className="sortable__handle"
        aria-label={`Arrastar para reordenar: ${name}`}
        title="Arraste para mudar a ordem"
        disabled={disabled}
        {...attributes}
        {...listeners}
      >
        <Icon name="grip" size={20} />
      </button>
      <div className="sortable__content">{children}</div>
      <div className="sortable__moves">
        <button type="button" className="btn btn--ghost btn--icon btn--sm" onClick={onUp} disabled={disabled || isFirst} aria-label={`Subir: ${name}`} title="Subir">
          <Icon name="up" size={16} />
        </button>
        <button type="button" className="btn btn--ghost btn--icon btn--sm" onClick={onDown} disabled={disabled || isLast} aria-label={`Descer: ${name}`} title="Descer">
          <Icon name="down" size={16} />
        </button>
      </div>
    </li>
  );
}
