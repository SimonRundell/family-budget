import { useState } from 'react';
import { Gear, Users } from '@phosphor-icons/react';
import { useFamily } from '../../hooks/useFamily';
import MemberManagerModal from './MemberManagerModal';

/**
 * Tab bar (top bar on mobile, side rail on wide viewports) for switching
 * between the household-wide view and each active member's view, plus a
 * settings affordance for adding/editing/deactivating members.
 */
export default function MemberTabBar() {
  const { members, selectedMemberId, setSelectedMemberId } = useFamily();
  const [managing, setManaging] = useState(false);

  return (
    <nav className="member-tab-bar" aria-label="Household members">
      <button
        type="button"
        className={`member-tab ${selectedMemberId === 'all' ? 'is-active' : ''}`}
        style={{ '--tab-colour': 'var(--color-primary)' }}
        onClick={() => setSelectedMemberId('all')}
      >
        <Users size={16} />
        All / Household
      </button>
      {members.map((member) => (
        <button
          key={member.id}
          type="button"
          className={`member-tab ${selectedMemberId === member.id ? 'is-active' : ''}`}
          style={{ '--tab-colour': member.colour, '--dot-colour': member.colour }}
          onClick={() => setSelectedMemberId(member.id)}
        >
          <span className="member-tab__dot" />
          {member.name}
        </button>
      ))}
      <button type="button" className="member-tab" onClick={() => setManaging(true)} aria-label="Manage members">
        <Gear size={16} />
        Manage
      </button>

      {managing && <MemberManagerModal onClose={() => setManaging(false)} />}
    </nav>
  );
}
