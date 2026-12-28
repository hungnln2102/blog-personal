import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Award, Check, Cpu, FolderKanban, Loader2, Sparkles } from 'lucide-react';
import {
  BANNER_PRESETS,
  DEFAULT_PROFILE,
  formatDate,
  injectPreviewCleanStyle,
  readBlogData,
  writeBlogData,
} from './lib/storage';
import { handleSpotlightLeave, handleSpotlightMove } from './lib/motion';
import { useFocusTrap } from './hooks/useFocusTrap';
import { AmbientCanvas } from './components/AmbientCanvas';
import { CursorRing } from './components/CursorRing';
import { SiteHeader } from './components/SiteHeader';
import { ProfileRail } from './components/ProfileRail';
import { SiteFooter } from './components/SiteFooter';
import { DetailModal } from './components/DetailModal';
import { CommandPalette } from './components/CommandPalette';
import { AdminStudio } from './components/AdminStudio';

function isAdminLocation() {
  return (
    window.location.hash.startsWith('#/admin') ||
    window.location.pathname === '/admin'
  );
}

export function App() {
  const [posts, setPosts] = useState([]);
  const [spaces, setSpaces] = useState([]);
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [loaded, setLoaded] = useState(false);

  const [isAdmin, setIsAdmin] = useState(isAdminLocation);
  const [activeSpaceId, setActiveSpaceId] = useState('all');
  const [activeSubProject, setActiveSubProject] = useState('all');
  const [selectedPost, setSelectedPost] = useState(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [toast, setToast] = useState('');
  const toastTimer = useRef(null);

  useFocusTrap(Boolean(selectedPost || commandOpen));

  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(total > 0 ? Math.min(100, (window.scrollY / total) * 100) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    let cancelled = false;
    readBlogData()
      .then((data) => {
        if (!cancelled) {
          setPosts(data.posts);
          setSpaces(data.spaces);
          setProfile(data.profile);
          setLoaded(true);
        }
      })
      .catch(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const syncRoute = () => setIsAdmin(isAdminLocation());
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  useEffect(() => {
    const handleKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !isAdmin) {
        e.preventDefault();
        setCommandOpen(true);
      }
      if (e.key === 'Escape') {
        if (commandOpen) setCommandOpen(false);
        else if (selectedPost) setSelectedPost(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isAdmin, commandOpen, selectedPost]);

  const notify = (msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 3200);
  };

  const saveAll = async (next) => {
    try {
      await writeBlogData(next);
      setPosts(next.posts);
      setSpaces(next.spaces);
      setProfile(next.profile);
      return true;
    } catch {
      notify('Không thể lưu vào bộ nhớ trình duyệt');
      return false;
    }
  };

  const handleSelectSpace = (spaceId) => {
    setActiveSpaceId(spaceId);
    setActiveSubProject('all');
  };

  const handleToggleLike = (event, post) => {
    event.stopPropagation();
    const liked = !post.liked;
    const likes = Math.max(0, (post.likes || 0) + (liked ? 1 : -1));
    const nextPosts = posts.map((p) =>
      p.id === post.id ? { ...p, liked, likes } : p
    );
    saveAll({ posts: nextPosts, spaces, profile });
  };

  const exitAdmin = () => {
    if (window.location.hash.startsWith('#/admin')) {
      window.location.hash = '';
    } else if (window.location.pathname === '/admin') {
      window.history.pushState({}, '', '/');
    }
    setIsAdmin(false);
  };

  const sortedPosts = useMemo(
    () => [...posts].sort((a, b) => new Date(b.date) - new Date(a.date)),
    [posts]
  );

  const activeSpace = useMemo(
    () => spaces.find((s) => s.id === activeSpaceId) || null,
    [spaces, activeSpaceId]
  );

  const subProjectOptions = useMemo(() => {
    if (!activeSpace) return [];
    const set = new Set(activeSpace.subProjects || []);
    for (const p of sortedPosts) {
      if (p.spaceId === activeSpace.id && p.subProject) set.add(p.subProject);
    }
    return Array.from(set);
  }, [activeSpace, sortedPosts]);

  const visiblePosts = useMemo(() => {
    return sortedPosts.filter((p) => {
      if (activeSpaceId !== 'all' && p.spaceId !== activeSpaceId) return false;
      if (activeSubProject !== 'all' && p.subProject !== activeSubProject) return false;
      return true;
    });
  }, [sortedPosts, activeSpaceId, activeSubProject]);

  const heroPost = useMemo(() => {
    if (activeSpaceId !== 'all' || !sortedPosts.length) return null;
    const visualCandidate = sortedPosts.find((p) => {
      const sp = spaces.find((s) => s.id === p.spaceId);
      return sp?.layout === 'visual' || (p.files && p.files.length > 0);
    });
    return visualCandidate || sortedPosts[0];
  }, [activeSpaceId, sortedPosts, spaces]);

  const groupedOverview = useMemo(() => {
    const rest = heroPost ? sortedPosts.filter((p) => p.id !== heroPost.id) : sortedPosts;
    const byLayout = { visual: [], repo: [], note: [] };
    for (const post of rest) {
      const sp = spaces.find((s) => s.id === post.spaceId);
      const layout = sp?.layout || (post.files?.length ? 'visual' : 'note');
      byLayout[layout].push(post);
    }
    return byLayout;
  }, [sortedPosts, heroPost, spaces]);

  const renderPreviewFrame = (post, fallbackLabel) => {
    const hasHtml = post.files && post.files.length > 0;
    if (post.coverImage) {
      return <img className="cover-img" src={post.coverImage} alt={post.title} />;
    }
    if (!hasHtml) {
      const preset =
        BANNER_PRESETS.find((b) => b.id === post.coverPreset) || BANNER_PRESETS[0];
      return (
        <div className="media-fallback" style={{ background: preset.bg }}>
          <span>{fallbackLabel}</span>
          <strong>{post.title}</strong>
        </div>
      );
    }
    return (
      <div className="preview-window">
        <div className="preview-bar" aria-hidden="true">
          <div className="preview-dots">
            <i />
            <i />
            <i />
          </div>
          <span className="preview-file-name">{post.files[0].name}</span>
        </div>
        <div className="preview-frame-wrap">
          <iframe
            title={`Xem trước ${post.title}`}
            srcDoc={injectPreviewCleanStyle(post.files[0].html)}
            sandbox=""
            scrolling="no"
            tabIndex={-1}
          />
        </div>
      </div>
    );
  };

  const renderVisualCard = (post) => {
    const sp = spaces.find((s) => s.id === post.spaceId);
    const hasHtml = post.files && post.files.length > 0;
    return (
      <article
        key={post.id}
        className="showcase-item"
        onClick={() => setSelectedPost(post)}
      >
        <div
          className="item-media spot-surface"
          onMouseMove={(e) => handleSpotlightMove(e, true)}
          onMouseLeave={handleSpotlightLeave}
        >
          {renderPreviewFrame(post, sp?.name || 'Dự án')}
          <span className="hover-play">
            {hasHtml ? 'Chạy thử ↗' : 'Xem chi tiết ↗'}
          </span>
        </div>

        <div className="item-caption">
          <div>
            <h3>{post.title}</h3>
            <div className="item-sub">
              <span style={{ color: sp?.color || 'var(--accent)' }}>
                {sp?.name || 'Bài viết'}
              </span>
              {post.subProject && (
                <>
                  <span>·</span>
                  <span>{post.subProject}</span>
                </>
              )}
              <span>·</span>
              <span>{formatDate(post.date)}</span>
            </div>
          </div>

          <button
            type="button"
            className={`like-btn ${post.liked ? 'liked' : ''}`}
            aria-label={`Thích ${post.title}`}
            aria-pressed={Boolean(post.liked)}
            onClick={(e) => handleToggleLike(e, post)}
          >
            ♥ <span>{post.likes || 0}</span>
          </button>
        </div>
      </article>
    );
  };

  const renderRepoCard = (post) => (
    <article
      key={post.id}
      className="repo-card spot-surface"
      onMouseMove={(e) => handleSpotlightMove(e, false)}
      onMouseLeave={handleSpotlightLeave}
      onClick={() => setSelectedPost(post)}
    >
      <div className="repo-top">
        <span className="repo-name">{post.title}</span>
        {post.tag && <span className="repo-lang">{post.tag}</span>}
      </div>
      {post.excerpt && <p>{post.excerpt}</p>}
    </article>
  );

  const renderNoteCard = (post) => {
    const sp = spaces.find((s) => s.id === post.spaceId);
    return (
      <article
        key={post.id}
        className="mini-vibe spot-surface"
        onMouseMove={(e) => handleSpotlightMove(e, false)}
        onMouseLeave={handleSpotlightLeave}
        onClick={() => setSelectedPost(post)}
      >
        <div className="mv-top">
          <span className="mv-label" style={{ color: sp?.color || 'var(--violet)' }}>
            {(sp?.name || 'Ghi chép').toUpperCase()} · {formatDate(post.date)}
          </span>
          <button
            type="button"
            className={`like-btn ${post.liked ? 'liked' : ''}`}
            aria-label={`Thích ${post.title}`}
            aria-pressed={Boolean(post.liked)}
            onClick={(e) => handleToggleLike(e, post)}
          >
            ♥ <span>{post.likes || 0}</span>
          </button>
        </div>
        <p className="mv-quote">{post.title}</p>
      </article>
    );
  };

  if (isAdmin) {
    return (
      <div className="app-root">
        <div className="aurora-bg" aria-hidden="true">
          <div className="aurora-orb o1" />
          <div className="aurora-orb o2" />
          <div className="aurora-orb o3" />
        </div>
        <AdminStudio
          posts={posts}
          spaces={spaces}
          profile={profile}
          onSaveAll={saveAll}
          onExitAdmin={exitAdmin}
          onNotify={notify}
        />
        {toast && (
          <div className="toast" role="status">
            <Check aria-hidden="true" size={16} />
            <span>{toast}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="app-root">
      <a className="skip-link" href="#main-content">
        Đi đến nội dung
      </a>

      <div
        className="read-progress"
        aria-hidden="true"
        style={{ width: `${scrollProgress}%` }}
      />

      <CursorRing />
      <AmbientCanvas />

      <SiteHeader
        profile={profile}
        spaces={spaces}
        activeSpaceId={activeSpaceId}
        onSelectSpace={handleSelectSpace}
        onOpenCommand={() => setCommandOpen(true)}
      />

      <div className="shell">
        <ProfileRail
          profile={profile}
          spaces={spaces}
          posts={posts}
          activeSpaceId={activeSpaceId}
          onSelectSpace={handleSelectSpace}
        />

        <main id="main-content" className="feed-main">
          {(() => {
            const preset =
              BANNER_PRESETS.find((b) => b.id === profile.bannerPreset) ||
              BANNER_PRESETS[0];
            const bannerStyle = activeSpace
              ? {
                  background: `radial-gradient(circle at 82% 20%, color-mix(in srgb, ${activeSpace.color || '#34d399'} 42%, transparent), transparent 55%), linear-gradient(135deg, #0d121d 0%, #07080d 100%)`,
                }
              : profile.bannerImage
                ? { backgroundImage: `url(${profile.bannerImage})` }
                : { background: preset.bg };

            return (
              <section
                className="visual-banner spot-surface"
                style={bannerStyle}
                onMouseMove={(e) => handleSpotlightMove(e, false)}
                onMouseLeave={handleSpotlightLeave}
                aria-label="Banner đầu trang"
              >
                {!activeSpace && profile.bannerImage && (
                  <div className="banner-img-scrim" aria-hidden="true" />
                )}
                <div className="banner-shapes" aria-hidden="true">
                  <span className="banner-ring" />
                  <span className="banner-ring r2" />
                </div>

                <div className="banner-copy">
                  <span className="banner-kicker">
                    <span className="pulse-dot" aria-hidden="true" />
                    {activeSpace
                      ? activeSpace.name.toUpperCase()
                      : `${(profile.role || 'PERSONAL HUB').toUpperCase()}`}
                  </span>
                  <h1>
                    {activeSpace
                      ? activeSpace.name
                      : profile.bannerTitle || 'Xây dựng Game, Hệ thống & Sản phẩm số.'}
                  </h1>
                  <p>
                    {activeSpace
                      ? `${visiblePosts.length} dự án & mục trong mảng này`
                      : profile.bannerSubtitle || 'Trang cá nhân lưu giữ thành tựu, dự án và công nghệ đang cập nhật.'}
                  </p>
                </div>
              </section>
            );
          })()}

          {activeSpaceId === 'all' && (
            <>
              {Array.isArray(profile.achievements) && profile.achievements.length > 0 && (
                <section className="personal-section" aria-label="Thành tựu nổi bật">
                  <div className="section-label-row">
                    <h2>
                      <Award aria-hidden="true" size={16} style={{ color: 'var(--accent)' }} />
                      Thành tựu &amp; Dấu ấn
                    </h2>
                    <span>Highlights</span>
                  </div>
                  <div className="achievements-grid">
                    {profile.achievements.map((item, idx) => (
                      <div
                        key={idx}
                        className="ach-card spot-surface"
                        onMouseMove={(e) => handleSpotlightMove(e, false)}
                        onMouseLeave={handleSpotlightLeave}
                      >
                        <span className="ach-value">{item.value}</span>
                        <strong>{item.title}</strong>
                        <p>{item.detail}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {((profile.tags && profile.tags.length > 0) ||
                (profile.learningTech && profile.learningTech.length > 0)) && (
                <section className="personal-section" aria-label="Công nghệ sử dụng và cập nhật">
                  <div className="section-label-row">
                    <h2>
                      <Cpu aria-hidden="true" size={16} style={{ color: 'var(--sky)' }} />
                      Công nghệ &amp; Radar cập nhật
                    </h2>
                    <span>Stack &amp; Learning</span>
                  </div>
                  <div className="tech-radar">
                    <div
                      className="tech-box spot-surface"
                      onMouseMove={(e) => handleSpotlightMove(e, false)}
                      onMouseLeave={handleSpotlightLeave}
                    >
                      <div className="tech-box-head core">
                        <span>Đang dùng chính</span>
                        <span>CORE</span>
                      </div>
                      <div className="tech-chips">
                        {(profile.tags || []).map((t) => (
                          <span className="tech-chip" key={t}>
                            <span className="s-dot" style={{ background: 'var(--accent)' }} />
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div
                      className="tech-box spot-surface"
                      onMouseMove={(e) => handleSpotlightMove(e, false)}
                      onMouseLeave={handleSpotlightLeave}
                    >
                      <div className="tech-box-head learning">
                        <span>Cần cập nhật / Đang nghiên cứu</span>
                        <span>RADAR</span>
                      </div>
                      <div className="tech-chips">
                        {(profile.learningTech || []).map((t) => (
                          <span className="tech-chip learning" key={t}>
                            <span className="pulse-dot" style={{ background: 'var(--sky)' }} />
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>
              )}
            </>
          )}

          {activeSpace && subProjectOptions.length > 0 && (
            <div className="sub-chips" role="group" aria-label="Lọc dự án con">
              <button
                type="button"
                className={`sub-chip ${activeSubProject === 'all' ? 'active' : ''}`}
                onClick={() => setActiveSubProject('all')}
              >
                Tất cả
              </button>
              {subProjectOptions.map((sub) => (
                <button
                  type="button"
                  key={sub}
                  className={`sub-chip ${activeSubProject === sub ? 'active' : ''}`}
                  onClick={() => setActiveSubProject(sub)}
                >
                  {sub}
                </button>
              ))}
            </div>
          )}

          {!loaded ? (
            <div className="empty-blog">
              <Loader2 aria-hidden="true" size={26} className="spin" />
              <p>Đang tải nội dung…</p>
            </div>
          ) : visiblePosts.length === 0 ? (
            <div className="empty-blog">
              <Sparkles aria-hidden="true" size={28} />
              <h2>Chưa có nội dung nào</h2>
              <p>
                Trang chủ chỉ hiển thị nội dung công khai. Truy cập{' '}
                <code>/#/admin</code> để tạo mảng dự án, chỉnh sửa hồ sơ và đăng bài viết mới.
              </p>
            </div>
          ) : activeSpaceId === 'all' ? (
            <>
              {heroPost && (
                <section className="personal-section" aria-label="Dự án tiêu biểu">
                  <div className="section-label-row">
                    <h2>
                      <FolderKanban aria-hidden="true" size={16} style={{ color: 'var(--accent)' }} />
                      Dự án tiêu biểu
                    </h2>
                    <span>Featured Project</span>
                  </div>
                  <article
                    className="hero-story spot-surface"
                    onMouseMove={(e) => handleSpotlightMove(e, false)}
                    onMouseLeave={handleSpotlightLeave}
                    onClick={() => setSelectedPost(heroPost)}
                  >
                    <div className="hero-media">
                      {renderPreviewFrame(heroPost, 'Dự án')}
                      <span className="hover-play">
                        {heroPost.files?.length ? 'Chạy thử HTML ↗' : 'Xem dự án ↗'}
                      </span>
                    </div>

                    <div className="hero-copy">
                      <div className="story-meta">
                        {spaces.find((s) => s.id === heroPost.spaceId)?.name
                          ? spaces.find((s) => s.id === heroPost.spaceId).name.toUpperCase()
                          : 'DỰ ÁN'}
                        {heroPost.subProject ? ` / ${heroPost.subProject.toUpperCase()}` : ''}
                      </div>
                      <h2>{heroPost.title}</h2>
                      {heroPost.excerpt && <p>{heroPost.excerpt}</p>}
                      <div className="hero-foot">
                        <span>Cập nhật {formatDate(heroPost.date)}</span>
                        <span style={{ color: 'var(--accent)', fontWeight: 600 }}>Xem chi tiết →</span>
                      </div>
                    </div>
                  </article>
                </section>
              )}

              {groupedOverview.visual.length > 0 && (
                <section className="group-block">
                  <div className="group-head">
                    <h2>
                      <span className="s-dot" style={{ background: 'var(--accent)' }} />
                      Dự án &amp; Bản mẫu
                    </h2>
                  </div>
                  <div className="showcase-grid">
                    {groupedOverview.visual.map(renderVisualCard)}
                  </div>
                </section>
              )}

              {groupedOverview.repo.length > 0 && (
                <section className="group-block">
                  <div className="group-head">
                    <h2>
                      <span className="s-dot" style={{ background: 'var(--amber)' }} />
                      Repo hay dùng
                    </h2>
                  </div>
                  <div className="repo-grid">
                    {groupedOverview.repo.map(renderRepoCard)}
                  </div>
                </section>
              )}

              {groupedOverview.note.length > 0 && (
                <section className="group-block">
                  <div className="group-head">
                    <h2>
                      <span className="s-dot" style={{ background: 'var(--violet)' }} />
                      Góc hay &amp; Ghi chép
                    </h2>
                  </div>
                  <div className="vibe-strip">
                    {groupedOverview.note.map(renderNoteCard)}
                  </div>
                </section>
              )}
            </>
          ) : activeSpace?.layout === 'repo' ? (
            <div className="repo-grid">{visiblePosts.map(renderRepoCard)}</div>
          ) : activeSpace?.layout === 'note' ? (
            <div className="vibe-strip">{visiblePosts.map(renderNoteCard)}</div>
          ) : (
            <div className="showcase-grid">
              {visiblePosts.map(renderVisualCard)}
            </div>
          )}
        </main>
      </div>

      <SiteFooter
        profile={profile}
        spaces={spaces}
        onSelectSpace={handleSelectSpace}
      />

      {selectedPost && (
        <DetailModal
          post={selectedPost}
          space={spaces.find((s) => s.id === selectedPost.spaceId) || null}
          onClose={() => setSelectedPost(null)}
        />
      )}

      {commandOpen && (
        <CommandPalette
          posts={posts}
          spaces={spaces}
          onSelectPost={setSelectedPost}
          onSelectSpace={handleSelectSpace}
          onClose={() => setCommandOpen(false)}
        />
      )}

      {toast && (
        <div className="toast" role="status">
          <Check aria-hidden="true" size={16} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
