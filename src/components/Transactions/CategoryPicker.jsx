import CategoryIcon from '../UI/CategoryIcon';

/**
 * A scannable icon grid for choosing a category, filtered to the current
 * transaction type (income/outgoing).
 * @param {{categories:object[],value:number|null,onChange:Function}} props
 */
export default function CategoryPicker({ categories, value, onChange }) {
  return (
    <div className="category-grid" role="listbox" aria-label="Category">
      {categories.map((category) => {
        const selected = category.id === value;
        return (
          <button
            key={category.id}
            type="button"
            role="option"
            aria-selected={selected}
            className={`category-tile ${selected ? 'is-selected' : ''}`}
            style={{ '--tile-colour': category.colour, '--tile-colour-tint': `${category.colour}22` }}
            onClick={() => onChange(category.id)}
          >
            <CategoryIcon name={category.icon} size={22} color={category.colour} weight="fill" />
            <span>{category.name}</span>
          </button>
        );
      })}
    </div>
  );
}
