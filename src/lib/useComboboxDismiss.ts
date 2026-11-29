import { useEffect, type RefObject } from 'react';

export function useComboboxDismiss(open: boolean, field: RefObject<HTMLElement>, dismiss: () => void) {
  useEffect(() => {
    if (!open) return;
    let pointerDown = false;
    const outside = (event: Event) => event.target instanceof Node && !field.current?.contains(event.target);
    const startPointer = () => { pointerDown = true; };
    const endPointer = () => { pointerDown = false; };
    const onFocus = (event: FocusEvent) => { if (!pointerDown && outside(event)) dismiss(); };
    const onClick = (event: MouseEvent) => {
      endPointer();
      if (outside(event)) dismiss();
    };
    // Closing an inline list on pointer-down moves the control between press and release.
    document.addEventListener('pointerdown', startPointer, true);
    document.addEventListener('pointercancel', endPointer, true);
    document.addEventListener('keydown', endPointer, true);
    document.addEventListener('focusin', onFocus, true);
    document.addEventListener('click', onClick, true);
    return () => {
      document.removeEventListener('pointerdown', startPointer, true);
      document.removeEventListener('pointercancel', endPointer, true);
      document.removeEventListener('keydown', endPointer, true);
      document.removeEventListener('focusin', onFocus, true);
      document.removeEventListener('click', onClick, true);
    };
  }, [open, field, dismiss]);
}
