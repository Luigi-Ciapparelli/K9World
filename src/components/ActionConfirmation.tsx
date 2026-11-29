import { useEffect, useId, useRef, useState, type RefObject } from 'react';
import './action-confirmation.css';

type Props = {
  title: string;
  description: string;
  action: string;
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
  fallbackFocus?: RefObject<HTMLButtonElement>;
};

export function ActionConfirmation({ title, description, action, onConfirm, onClose, fallbackFocus }: Props) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const element = dialog.current, opener = document.activeElement, fallback = fallbackFocus?.current;
    element?.showModal();
    return () => {
      element?.close();
      if (opener instanceof HTMLElement && opener.isConnected && !opener.matches(':disabled')) opener.focus();
      else fallback?.focus();
    };
  }, [fallbackFocus]);

  async function confirm() {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      await onConfirm();
      onClose();
    } catch {
      setError('Operazione non riuscita. Puoi riprovare.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return <dialog className="pc-action-confirmation" ref={dialog} aria-labelledby={id + '-title'} aria-describedby={id + '-description'}
    onCancel={event => { event.preventDefault(); if (!lock.current) onClose(); }}>
    <h2 id={id + '-title'}>{title}</h2>
    <p id={id + '-description'}>{description}</p>
    {error && <p role="alert">{error}</p>}
    <div>
      <button type="button" disabled={busy} onClick={onClose}>Annulla</button>
      <button type="button" disabled={busy} onClick={confirm}>{busy ? 'Attendi…' : action}</button>
    </div>
  </dialog>;
}
