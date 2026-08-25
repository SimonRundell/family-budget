import { useState } from 'react';
import CategoryIcon from '../UI/CategoryIcon';
import { createCategory, updateCategory } from '../../api/categories';

const ICON_OPTIONS = [
  'home', 'lightning', 'flame', 'drop', 'bank', 'wifi-high', 'device-mobile', 'shopping-cart',
  'gas-pump', 'car', 'wrench', 'bus', 'monitor-play', 'shield-check', 'baby', 'graduation-cap',
  't-shirt', 'heartbeat', 'paw-print', 'hammer', 'fork-knife', 'popcorn', 'gift', 'piggy-bank',
  'credit-card', 'briefcase', 'laptop', 'hand-heart', 'armchair', 'chart-line-up', 'airplane',
  'book-open', 'music-notes', 'game-controller', 'first-aid-kit', 'umbrella', 'tree', 'bicycle', 'tag',
];

const COLOUR_OPTIONS = [
  '#2F6F6B', '#E07A5F', '#3D5A80', '#E9B44C', '#81A684',
  '#B56576', '#6D597A', '#457B9D', '#C15C42', '#245A56',
];

/**
 * Add/edit form for a category: name, income/outgoing type, icon and colour.
 * @param {{initial?:object,onSaved:Function,onCancel:Function}} props
 */
export default function CategoryForm({ initial = {}, onSaved, onCancel }) {
  const [name, setName] = useState(initial.name || '');
  const [type, setType] = useState(initial.type || 'outgoing');
  const [icon, setIcon] = useState(initial.icon || 'tag');
  const [colour, setColour] = useState(initial.colour || COLOUR_OPTIONS[0]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = { name, type, icon, colour };
      if (initial.id) {
        await updateCategory(initial.id, payload);
      } else {
        await createCategory(payload);
      }
      onSaved();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not save the category.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="stack" onSubmit={handleSubmit}>
      <div className="pill-tabs">
        <button type="button" className={`pill-tab ${type === 'outgoing' ? 'is-active' : ''}`} onClick={() => setType('outgoing')}>Outgoing</button>
        <button type="button" className={`pill-tab ${type === 'income' ? 'is-active' : ''}`} onClick={() => setType('income')}>Income</button>
      </div>

      <div className="field">
        <label className="field__label" htmlFor="category_name">Name</label>
        <input id="category_name" className="input" value={name} onChange={(e) => setName(e.target.value)} required />
      </div>

      <div className="field">
        <span className="field__label">Colour</span>
        <div className="row row--wrap">
          {COLOUR_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              className={`colour-swatch ${colour === option ? 'is-selected' : ''}`}
              style={{ '--swatch-colour': option }}
              onClick={() => setColour(option)}
              aria-label={option}
            />
          ))}
          <input
            type="color"
            className="colour-input"
            value={colour}
            onChange={(e) => setColour(e.target.value)}
            aria-label="Custom colour"
          />
        </div>
      </div>

      <div className="field">
        <span className="field__label">Icon</span>
        <div className="category-grid">
          {ICON_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              aria-label={option}
              aria-pressed={icon === option}
              className={`category-tile ${icon === option ? 'is-selected' : ''}`}
              style={{ '--tile-colour': colour, '--tile-colour-tint': `${colour}22` }}
              onClick={() => setIcon(option)}
            >
              <CategoryIcon name={option} size={20} color={colour} />
            </button>
          ))}
        </div>
      </div>

      {error && <p className="field__error">{error}</p>}

      <div className="row">
        <button type="button" className="btn btn--ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting ? 'Saving…' : initial.id ? 'Save changes' : 'Add category'}
        </button>
      </div>
    </form>
  );
}
