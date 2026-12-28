import React from 'react';

export function SiteFooter({ profile, spaces, onSelectSpace }) {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-grid">
          <div>
            <a
              className="brand"
              href="#main-content"
              onClick={(e) => {
                e.preventDefault();
                onSelectSpace('all');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              <span className="brand-dot" aria-hidden="true">
                {profile.avatarChar || 'H'}
              </span>
              <span>{profile.brand || 'hưng.'}</span>
            </a>
            <p className="footer-desc">{profile.bio}</p>
          </div>

          <div className="footer-col">
            <h4>Khám phá</h4>
            <ul>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onSelectSpace('all');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  Tổng quan
                </button>
              </li>
              {spaces.map((space) => (
                <li key={space.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectSpace(space.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    {space.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h4>Kết nối</h4>
            <ul>
              {profile.githubUrl && (
                <li>
                  <a href={profile.githubUrl} target="_blank" rel="noreferrer">
                    GitHub ↗
                  </a>
                </li>
              )}
              {profile.email && (
                <li>
                  <a href={`mailto:${profile.email}`}>Email ↗</a>
                </li>
              )}
              {profile.linkedinUrl && (
                <li>
                  <a href={profile.linkedinUrl} target="_blank" rel="noreferrer">
                    LinkedIn ↗
                  </a>
                </li>
              )}
              {!profile.githubUrl && !profile.email && !profile.linkedinUrl && (
                <li style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
                  Cập nhật liên kết trong trang quản trị
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {profile.name} · Personal Blog
          </span>
          <a
            className="back-top"
            href="#main-content"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            Lên đầu trang ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
