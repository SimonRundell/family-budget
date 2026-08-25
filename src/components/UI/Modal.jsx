import { X } from '@phosphor-icons/react';

/**
 * A bottom-sheet-on-mobile, centred-on-desktop modal dialog.
 * @param {{title:string,onClose:Function,children:React.ReactNode}} props
 */
export default function Modal({ title, onClose, children }) {
  return (
    <div className="modal-overlay" onClick={onClose} role="presentation">
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="row row--between modal__header">
          <h2 className="display-md">{title}</h2>
          <button type="button" className="btn btn--icon btn--ghost" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
