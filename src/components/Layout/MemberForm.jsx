import { useState } from 'react';
import CategoryIcon from '../UI/CategoryIcon';
import { createMember, updateMember } from '../../api/members';

const ICON_OPTIONS = ['user', 'baby', 'graduation-cap', 'briefcase', 'house', 'heart', 'star', 'smiley'];
const COLOUR_OPTIONS = ['#245A56', '#E07A5F', '#3D5A80', '#E9B44C', '#81A684', '#B56576', '#6D597A', '#457B9D'];

/**
 * Add/edit form for a household member (or shared "tab" like Household/Joint).
 * @param {{initial?:object,onSaved:Function,onCancel:Function}} props
 */
export default function MemberForm({ initial = {}, onSaved, onCancel }) {
  const [name, setName] = useState(initial.name || '');
  const [colour, setColour] = useState(initial.colour || COLOUR_OPTIONS[0]);
  const [icon, setIcon] = useState(initial.icon || 'user');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = { name, colour, icon };
      if (initial.id) {
        await updateMember(initial.id, payload);
      } else {
        await createMember(payload);
      }
      onSaved();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not save this member.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="stack" onSubmit={handleSubmit}>
      <div className="field">
        <label className="field__label" htmlFor="member_name">Name</label>
        <input
          id="member_name"
          className="input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          placeholder="e.g. Jack, or Household for shared bills"
        />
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
          {submitting ? 'Saving…' : initial.id ? 'Save changes' : 'Add member'}
        </button>
      </div>
    </form>
  );
}
