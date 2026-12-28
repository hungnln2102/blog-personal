import React, { useEffect, useState } from 'react';

export function ProfileRail({
  profile,
  spaces,
  posts,
  activeSpaceId,
  onSelectSpace,
}) {
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
  );

  useEffect(() => {
    const id = setInterval(() => {
      setClock(
        new Date().toLocaleTimeString('vi-VN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const tags = Array.isArray(profile.tags) ? profile.tags.filter(Boolean) : [];
  const totalHtml = posts.reduce((acc, p) => acc + (p.files?.length || 0), 0);

  return (
    <aside className="profile-rail" aria-label="Thông tin tác giả và chuyên mục">
      <div className="profile-beam">
        <section className="p-card" aria-label="Về tôi">
          <div className="p-clock-row">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--accent)' }}>
              <span className="pulse-dot" aria-hidden="true" />
              ONLINE
            </span>
            <span>VN · {clock}</span>
          </div>

          <div className="p-head">
            <div className="ava-ring" aria-hidden="true">
              <div className="ava-core">{profile.avatarChar || 'H'}</div>
            </div>
            <div>
              <div className="p-name">{profile.name}</div>
              <div className="p-role">{profile.role}</div>
            </div>
          </div>

          {profile.bio && <p className="p-bio">{profile.bio}</p>}

          {profile.nowText && (
            <div className="p-now">
              <b>
                <span className="pulse-dot" aria-hidden="true" />
                HIỆN TẠI
              </b>
              <span>{profile.nowText}</span>
            </div>
          )}

          <div className="p-stats" aria-label="Thống kê nhanh">
            <div className="p-stat">
              <strong>{posts.length}</strong>
              <span>Bài viết</span>
            </div>
            <div className="p-stat">
              <strong>{spaces.length}</strong>
              <span>Mảng</span>
            </div>
            <div className="p-stat">
              <strong>{totalHtml}</strong>
              <span>HTML</span>
            </div>
          </div>

          {tags.length > 0 && (
            <div className="p-tags">
              {tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          )}

          {(profile.githubUrl || profile.email || profile.linkedinUrl) && (
            <div className="p-links">
              {profile.githubUrl && (
                <a href={profile.githubUrl} target="_blank" rel="noreferrer">
                  GitHub ↗
                </a>
              )}
              {profile.email && <a href={`mailto:${profile.email}`}>Email ↗</a>}
              {profile.linkedinUrl && (
                <a href={profile.linkedinUrl} target="_blank" rel="noreferrer">
                  LinkedIn ↗
                </a>
              )}
            </div>
          )}
        </section>
      </div>

      <nav className="spaces-card" aria-label="Khám phá theo mảng">
        <div className="spaces-label">Khám phá theo mảng</div>
        <button
          type="button"
          className={`space-btn ${activeSpaceId === 'all' ? 'active' : ''}`}
          aria-current={activeSpaceId === 'all' ? 'page' : undefined}
          onClick={() => onSelectSpace('all')}
        >
          <span className="space-left">
            <span className="s-dot" style={{ background: '#ffffff' }} aria-hidden="true" />
            <span>Tổng quan</span>
          </span>
          <span className="s-cnt">{posts.length}</span>
        </button>

        {spaces.map((space) => {
          const count = posts.filter((p) => p.spaceId === space.id).length;
          return (
            <button
              type="button"
              key={space.id}
              className={`space-btn ${activeSpaceId === space.id ? 'active' : ''}`}
              aria-current={activeSpaceId === space.id ? 'page' : undefined}
              onClick={() => onSelectSpace(space.id)}
            >
              <span className="space-left">
                <span
                  className="s-dot"
                  style={{ background: space.color || '#34d399' }}
                  aria-hidden="true"
                />
                <span>{space.name}</span>
              </span>
              <span className="s-cnt">{count}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
