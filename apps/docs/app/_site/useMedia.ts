import { useEffect, useState } from 'react';

/* Whether a media query matches. False on the server and on the first render,
   so what the server wrote is what hydrates. */
export function useMedia(query: string): boolean {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const q = matchMedia(query);
    const read = () => setMatches(q.matches);
    read();
    q.addEventListener('change', read);
    return () => q.removeEventListener('change', read);
  }, [query]);
  return matches;
}
