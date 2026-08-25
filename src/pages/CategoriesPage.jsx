import { useRef, useState } from 'react';
import { DotsSixVertical, PencilSimple, Plus, Tag, Trash } from '@phosphor-icons/react';
import { useFamily } from '../hooks/useFamily';
import { deleteCategory, updateCategory } from '../api/categories';
import Modal from '../components/UI/Modal';
import EmptyState from '../components/UI/EmptyState';
import CategoryIcon from '../components/UI/CategoryIcon';
import CategoryForm from '../components/Categories/CategoryForm';

/**
 * Renders one type group (income or outgoing) as a drag-to-reorder list.
 * @param {{title:string,items:object[],onReorder:Function,onEdit:Function,onDelete:Function}} props
 */
function CategoryGroup({ title, items, onReorder, onEdit, onDelete }) {
  const dragIndexRef = useRef(null);

  const handleDrop = (dropIndex) => {
    const dragIndex = dragIndexRef.current;
    if (dragIndex === null || dragIndex === dropIndex) return;
    const reordered = [...items];
    const [moved] = reordered.splice(dragIndex, 1);
    reordered.splice(dropIndex, 0, moved);
    onReorder(reordered);
    dragIndexRef.current = null;
  };

  if (items.length === 0) return null;

  return (
    <div className="stack">
      <h3 className="display-md">{title}</h3>
      <ul className="stack">
        {items.map((category, index) => (
          <li
            key={category.id}
            className="transaction-row"
            draggable
            onDragStart={() => { dragIndexRef.current = index; }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleDrop(index)}
          >
            <DotsSixVertical size={18} className="text-faint" />
            <span
              className="icon-chip"
              style={{ '--chip-colour': category.colour, '--chip-colour-tint': `${category.colour}22` }}
            >
              <CategoryIcon name={category.icon} color={category.colour} />
            </span>
            <span className="transaction-row__body">
              <span className="transaction-row__title">{category.name}</span>
              {!!category.is_default && <span className="transaction-row__meta">Starter category</span>}
            </span>
            <button type="button" className="btn btn--icon btn--ghost" onClick={() => onEdit(category)} aria-label="Edit">
              <PencilSimple size={18} />
            </button>
            <button type="button" className="btn btn--icon btn--ghost" onClick={() => onDelete(category)} aria-label="Delete">
              <Trash size={18} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Category management: CRUD, drag-to-reorder, colour/icon picker.
 */
export default function CategoriesPage() {
  const { categories, refreshCategories } = useFamily();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(null);

  const outgoing = categories.filter((c) => c.type === 'outgoing');
  const income = categories.filter((c) => c.type === 'income');

  const persistOrder = async (reordered) => {
    await Promise.all(reordered.map((category, index) => updateCategory(category.id, { sort_order: index })));
    refreshCategories();
  };

  const handleDelete = async (category) => {
    if (!window.confirm(`Delete "${category.name}"? Existing transactions will keep this category.`)) return;
    await deleteCategory(category.id);
    refreshCategories();
  };

  const handleSaved = () => {
    setAdding(false);
    setEditing(null);
    refreshCategories();
  };

  return (
    <div className="stack stack--lg">
      <div className="row row--between row--wrap">
        <h1 className="display-lg">Categories</h1>
        <button type="button" className="btn btn--primary" onClick={() => setAdding(true)}>
          <Plus size={18} /> Add category
        </button>
      </div>

      {categories.length === 0 ? (
        <EmptyState icon={<Tag size={40} />} title="No categories yet" description="Add your first category to start tracking spend." />
      ) : (
        <div className="stack stack--lg">
          <CategoryGroup title="Outgoings" items={outgoing} onReorder={persistOrder} onEdit={setEditing} onDelete={handleDelete} />
          <CategoryGroup title="Income" items={income} onReorder={persistOrder} onEdit={setEditing} onDelete={handleDelete} />
        </div>
      )}

      {adding && (
        <Modal title="Add category" onClose={() => setAdding(false)}>
          <CategoryForm onSaved={handleSaved} onCancel={() => setAdding(false)} />
        </Modal>
      )}

      {editing && (
        <Modal title="Edit category" onClose={() => setEditing(null)}>
          <CategoryForm initial={editing} onSaved={handleSaved} onCancel={() => setEditing(null)} />
        </Modal>
      )}
    </div>
  );
}
