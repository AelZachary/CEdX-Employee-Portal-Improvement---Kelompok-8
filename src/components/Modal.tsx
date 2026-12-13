import { useEffect, useId, useRef, type MouseEvent, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  title: string;
  subtitle?: string;
  size?: 'default' | 'wide' | 'small';
  headerContent?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  onClose: () => void;
}

export function Modal({ title, subtitle, size = 'default', headerContent, actions, children, onClose }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    document.body.classList.add('modal-open');
    return () => {
      dialog.close();
      document.body.classList.remove('modal-open');
    };
  }, []);

  const closeFromBackdrop = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className={`modal modal--${size}`}
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onMouseDown={closeFromBackdrop}
    >
      <div className="modal__shell">
        <div className="modal__header">
          <div className="modal__title">
            <h2 id={titleId}>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          {headerContent && <div className="modal__header-content">{headerContent}</div>}
          <div className="modal__header-actions">
            {actions}
            <button className="icon-button modal__close" type="button" onClick={onClose} aria-label="Close dialog">
              <X size={21} />
            </button>
          </div>
        </div>
        <div className="modal__body">{children}</div>
      </div>
    </dialog>
  );
}
