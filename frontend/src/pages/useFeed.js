import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api/client.js';

const PAGE_SIZE = 5;

/** Loads the feed page by page (newest first). */
export function useFeed() {
  const [posts, setPosts] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const next = useRef(null); // cursor of the next page
  const request = useRef(0); // ignores responses from an outdated request

  const load = useCallback(
    async (reset) => {
      const id = ++request.current;
      if (reset) next.current = null;
      setLoading(true);
      setError('');

      const cursor = next.current;
      const query = new URLSearchParams({ limit: PAGE_SIZE, ...(cursor && { cursor }) });

      try {
        const data = await api(`/posts?${query}`);
        if (id !== request.current) return;
        next.current = data.nextCursor;
        setHasMore(data.hasMore);
        setPosts((current) => {
          if (reset) return data.posts;
          const seen = new Set(current.map((p) => p.id));
          return [...current, ...data.posts.filter((p) => !seen.has(p.id))];
        });
      } catch (err) {
        if (id === request.current) setError(err.message);
      } finally {
        if (id === request.current) setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    load(true);
  }, [load]);

  const updatePost = useCallback((updated) => {
    setPosts((current) => current.map((p) => (p.id === updated.id ? updated : p)));
  }, []);

  const addPost = useCallback((post) => setPosts((current) => [post, ...current]), []);

  return { posts, hasMore, loading, error, loadMore: () => load(false), reload: () => load(true), updatePost, addPost };
}
