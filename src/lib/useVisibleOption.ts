import { useEffect } from 'react';

/** Scroll the list, keeping keyboard focus and the rest of the page in place. */
export function useVisibleOption(id: string | undefined) {
  useEffect(() => {
    const option = id ? document.getElementById(id) : null;
    const list = option?.parentElement;
    if (!list || !option) return;
    const box = list.getBoundingClientRect(), row = option.getBoundingClientRect();
    if (row.bottom > box.bottom) list.scrollTop += row.bottom - box.bottom + list.clientTop;
    else if (row.top < box.top) list.scrollTop -= box.top - row.top + list.clientTop;
  }, [id]);
}
