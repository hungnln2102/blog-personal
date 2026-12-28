import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search } from 'lucide-react';

export function CommandPalette({
  posts,
  spaces,
  onSelectPost,
  onSelectSpace,
  onClose,
}) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const spaceItems = spaces
      .filter((s) => !q || s.name.toLowerCase().includes(q))
      .map((s) => ({
        key: `space-${s.id}`,
        title: s.name,
        hint: 'Mảng dự án',
        run: () => onSelectSpace(s.id),
      }));

    const postItems = posts
      .filter((p) => {
        if (!q) return true;
        return `${p.title} ${p.excerpt || ''} ${p.subProject || ''} ${p.tag || ''}`
          .toLowerCase()
          .includes(q);
      })
      .slice(0, 10)
      .map((p) => {
        const sp = spaces.find((s) => s.id === p.spaceId);
        return {
          key: `post-${p.id}`,
          title: p.title,
          hint: sp ? sp.name : 'Bài viết',
          run: () => onSelectPost(p),
        };
      });

    return [...postItems, ...spaceItems];
  }, [query, posts, spaces, onSelectPost, onSelectSpace]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <section
        className="cmd-box"
        role="dialog"
        aria-modal="true"
        aria-label="Tìm nhanh bài viết và dự án"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cmd-input-row">
          <Search aria-hidden="true" size={16} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm nhanh dự án, repo hoặc bài viết..."
            aria-label="Từ khóa tìm nhanh"
          />
        </div>

        <div className="cmd-list">
          {results.length > 0 ? (
            results.map((item) => (
              <button
                type="button"
                key={item.key}
                className="cmd-item"
                onClick={() => {
                  onClose();
                  item.run();
                }}
              >
                <span>{item.title}</span>
                <small>{item.hint}</small>
              </button>
            ))
          ) : (
            <div style={{ padding: '18px 12px', color: 'var(--text-muted)', fontSize: '13.5px' }}>
              Không tìm thấy kết quả phù hợp.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
