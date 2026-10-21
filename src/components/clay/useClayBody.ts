import { useEffect } from 'react';

// Clay pages share the deep-navy page background with the maze.
export function useClayBody() {
  useEffect(() => {
    document.body.classList.add('mz-body');
    // The hash router keeps the previous page's scroll offset; the maze sets
    // its own position right after, static pages start at the top.
    window.scrollTo({ top: 0 });
    return () => document.body.classList.remove('mz-body');
  }, []);
}
