import { useState } from 'react';
import { PencilSimple, Plus, Trash } from '@phosphor-icons/react';
import { useFamily } from '../../hooks/useFamily';
import { deleteMember } from '../../api/members';
import Modal from '../UI/Modal';
import CategoryIcon from '../UI/CategoryIcon';
import MemberForm from './MemberForm';

/**
 * Manage household members: add, rename/recolour, or deactivate.
 * @param {{onClose:Function}} props
 */
export default function MemberManagerModal({ onClose }) {
  const { members, refreshMembers } = useFamily();
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);

  const handleDeactivate = async (member) => {
    if (!window.confirm(`Remove "${member.name}" from active tabs? Their past transactions are kept.`)) return;
    await deleteMember(member.id);
    refreshMembers();
  };

  const handleSaved = () => {
    setAdding(false);
    setEditing(null);
    refreshMembers();
  };

  if (adding || editing) {
    return (
      <Modal title={editing ? 'Edit member' : 'Add member'} onClose={onClose}>
        <MemberForm initial={editing || {}} onSaved={handleSaved} onCancel={() => { setAdding(false); setEditing(null); }} />
      </Modal>
    );
  }

  return (
    <Modal title="Household members" onClose={onClose}>
      <div className="stack">
        <ul className="stack">
          {members.map((member) => (
            <li key={member.id} className="transaction-row">
              <span className="icon-chip" style={{ '--chip-colour': member.colour, '--chip-colour-tint': `${member.colour}22` }}>
                <CategoryIcon name={member.icon} color={member.colour} />
              </span>
              <span className="transaction-row__body transaction-row__title">{member.name}</span>
              <button type="button" className="btn btn--icon btn--ghost" onClick={() => setEditing(member)} aria-label="Edit">
                <PencilSimple size={18} />
              </button>
              <button type="button" className="btn btn--icon btn--ghost" onClick={() => handleDeactivate(member)} aria-label="Remove">
                <Trash size={18} />
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="btn btn--secondary btn--block" onClick={() => setAdding(true)}>
          <Plus size={18} /> Add a member
        </button>
      </div>
    </Modal>
  );
}
