import { useEffect } from 'react';

// Clay pages share the deep-navy page background with the maze.
export function useClayBody() {
  useEffect(() => {
    document.body.classList.add('mz-body');
    return () => document.body.classList.remove('mz-body');
  }, []);
}
