import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Cloud,
  Download,
  FileCode2,
  FolderPlus,
  HardDrive,
  Layers,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import {
  BANNER_PRESETS,
  SPACE_COLORS,
  exportBackupJson,
  formatBytes,
  formatDateTime,
  validateBackupPayload,
} from '../lib/storage';

const MAX_FILE_SIZE = 10 * 1024 * 1024;

export function AdminStudio({
  posts,
  spaces,
  profile,
  onSaveAll,
  onExitAdmin,
  onNotify,
}) {
  const [tab, setTab] = useState('posts');

  // Post Editor state
  const [editingPost, setEditingPost] = useState(null);
  const [postError, setPostError] = useState('');
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef(null);
  const replaceInputRef = useRef(null);
  const replaceIndexRef = useRef(-1);

  // Space creation state
  const [spaceName, setSpaceName] = useState('');
  const [spaceLayout, setSpaceLayout] = useState('visual');
  const [spaceSubInput, setSpaceSubInput] = useState('');
  const [spaceError, setSpaceError] = useState('');

  // Profile form state
  const [profileDraft, setProfileDraft] = useState(() => ({
    ...profile,
    tagsText: (profile.tags || []).join(', '),
    learningText: (profile.learningTech || []).join(', '),
    achievementsText: (profile.achievements || [])
      .map((a) => `${a.value} | ${a.title} | ${a.detail}`)
      .join('\n'),
  }));

  const startNewPost = () => {
    const firstSpace = spaces[0];
    setPostError('');
    setEditingPost({
      title: '',
      excerpt: '',
      content: '',
      spaceId: firstSpace?.id || '',
      subProject: '',
      tag: '',
      externalUrl: '',
      files: [],
      likes: 0,
      liked: false,
    });
  };

  const validateFiles = (files) => {
    if (files.some((f) => !f.name.toLowerCase().endsWith('.html') && !f.name.toLowerCase().endsWith('.htm'))) {
      setPostError('Chỉ hỗ trợ file .html hoặc .htm.');
      return false;
    }
    if (files.some((f) => f.size > MAX_FILE_SIZE)) {
      setPostError('Mỗi file tối đa 10 MB.');
      return false;
    }
    return true;
  };

  const handleAddFiles = async (incoming) => {
    setPostError('');
    const files = Array.from(incoming || []);
    if (!files.length || !validateFiles(files)) return;
    const now = new Date().toISOString();
    const added = await Promise.all(
      files.map(async (f) => ({
        name: f.name,
        size: f.size,
        html: await f.text(),
        uploadedAt: now,
      }))
    );
    setEditingPost((prev) => ({ ...prev, files: [...prev.files, ...added] }));
  };

  const handleReplaceFile = async (incoming) => {
    setPostError('');
    const file = incoming?.[0];
    const index = replaceIndexRef.current;
    if (!file || index < 0 || !validateFiles([file])) return;
    const now = new Date().toISOString();
    const nextFile = {
      name: file.name,
      size: file.size,
      html: await file.text(),
      uploadedAt: now,
    };
    setEditingPost((prev) => ({
      ...prev,
      files: prev.files.map((item, i) => (i === index ? nextFile : item)),
    }));
    replaceIndexRef.current = -1;
  };

  const handleSavePost = async (e) => {
    e.preventDefault();
    if (!editingPost.title.trim()) {
      setPostError('Hãy nhập tiêu đề bài viết hoặc dự án.');
      return;
    }
    const now = new Date().toISOString();
    const isEdit = Boolean(editingPost.id);
    const saved = {
      ...editingPost,
      id: editingPost.id || crypto.randomUUID(),
      title: editingPost.title.trim(),
      date: now,
      files: (editingPost.files || []).map((f) => ({
        ...f,
        uploadedAt: isEdit ? now : f.uploadedAt || now,
      })),
    };
    const nextPosts = isEdit
      ? posts.map((p) => (p.id === saved.id ? saved : p))
      : [saved, ...posts];

    if (await onSaveAll({ posts: nextPosts, spaces, profile })) {
      setEditingPost(null);
      onNotify(isEdit ? 'Đã cập nhật bài viết & ngày upload' : 'Đã đăng bài viết mới');
    }
  };

  const handleDeletePost = async (post) => {
    if (!window.confirm(`Xóa bài viết “${post.title}”?`)) return;
    const nextPosts = posts.filter((p) => p.id !== post.id);
    if (await onSaveAll({ posts: nextPosts, spaces, profile })) {
      onNotify('Đã xóa bài viết');
    }
  };

  const handleCreateSpace = async (e) => {
    e.preventDefault();
    setSpaceError('');
    const trimmed = spaceName.trim();
    if (!trimmed) {
      setSpaceError('Nhập tên mảng dự án.');
      return;
    }
    if (spaces.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      setSpaceError('Mảng này đã tồn tại.');
      return;
    }
    const subProjects = spaceSubInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const nextSpace = {
      id: `space-${crypto.randomUUID().slice(0, 8)}`,
      name: trimmed,
      layout: spaceLayout,
      color: SPACE_COLORS[spaces.length % SPACE_COLORS.length],
      subProjects,
    };
    if (await onSaveAll({ posts, spaces: [...spaces, nextSpace], profile })) {
      setSpaceName('');
      setSpaceSubInput('');
      onNotify(`Đã tạo mảng “${trimmed}”`);
    }
  };

  const handleDeleteSpace = async (space) => {
    if (!window.confirm(`Xóa mảng “${space.name}”? Bài viết trong mảng sẽ không bị xóa.`)) return;
    const nextSpaces = spaces.filter((s) => s.id !== space.id);
    const nextPosts = posts.map((p) =>
      p.spaceId === space.id ? { ...p, spaceId: '', subProject: '' } : p
    );
    if (await onSaveAll({ posts: nextPosts, spaces: nextSpaces, profile })) {
      onNotify(`Đã xóa mảng “${space.name}”`);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const tags = profileDraft.tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const learningTech = (profileDraft.learningText || '')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const achievements = (profileDraft.achievementsText || '')
      .split('\n')
      .map((line) => line.split('|').map((part) => part.trim()))
      .filter((parts) => parts[0] && parts[1])
      .map(([value, title, detail = '']) => ({ value, title, detail }));

    const nextProfile = {
      ...profileDraft,
      tags,
      learningTech,
      achievements,
      avatarChar: (profileDraft.avatarChar || profileDraft.name?.[0] || 'H').slice(0, 2),
    };
    delete nextProfile.tagsText;
    delete nextProfile.learningText;
    delete nextProfile.achievementsText;
    if (await onSaveAll({ posts, spaces, profile: nextProfile })) {
      onNotify('Đã lưu thông tin cá nhân, thành tựu & công nghệ');
    }
  };

  const handleRestoreBackup = async (event) => {
    try {
      const file = event.target.files?.[0];
      if (!file) return;
      const data = JSON.parse(await file.text());
      if (!validateBackupPayload(data)) throw new Error('invalid');
      if (window.confirm('Thay thế toàn bộ dữ liệu hiện tại bằng bản sao lưu này?')) {
        const nextSpaces = Array.isArray(data.spaces) ? data.spaces : spaces;
        const nextProfile = data.profile ? { ...profile, ...data.profile } : profile;
        if (await onSaveAll({ posts: data.posts, spaces: nextSpaces, profile: nextProfile })) {
          onNotify('Đã khôi phục bản sao lưu');
        }
      }
    } catch {
      onNotify('File sao lưu không hợp lệ');
    } finally {
      event.target.value = '';
    }
  };

  const selectedSpaceObj = editingPost
    ? spaces.find((s) => s.id === editingPost.spaceId) || null
    : null;

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div>
          <span className="modal-meta">STUDIO QUẢN TRỊ RIÊNG · /ADMIN</span>
          <h1>Quản lý Blog &amp; Dự án</h1>
        </div>
        <button type="button" className="btn secondary" onClick={onExitAdmin}>
          <ArrowLeft aria-hidden="true" size={16} />
          Xem trang Blog
        </button>
      </header>

      <div className="admin-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'posts'}
          className={`admin-tab ${tab === 'posts' ? 'active' : ''}`}
          onClick={() => setTab('posts')}
        >
          <FileCode2 aria-hidden="true" size={16} />
          Bài viết &amp; Dự án ({posts.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'spaces'}
          className={`admin-tab ${tab === 'spaces' ? 'active' : ''}`}
          onClick={() => setTab('spaces')}
        >
          <Layers aria-hidden="true" size={16} />
          Mảng dự án ({spaces.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'profile'}
          className={`admin-tab ${tab === 'profile' ? 'active' : ''}`}
          onClick={() => setTab('profile')}
        >
          <User aria-hidden="true" size={16} />
          Về tôi
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'storage'}
          className={`admin-tab ${tab === 'storage' ? 'active' : ''}`}
          onClick={() => setTab('storage')}
        >
          <HardDrive aria-hidden="true" size={16} />
          Lưu trữ
        </button>
      </div>

      {tab === 'posts' && (
        <section className="admin-panel">
          {!editingPost ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <h2>Danh sách bài viết &amp; dự án</h2>
                <button type="button" className="btn primary" onClick={startNewPost}>
                  <Plus aria-hidden="true" size={16} />
                  Viết bài mới
                </button>
              </div>

              {posts.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
                  Chưa có bài viết nào. Bấm “Viết bài mới” để đăng bài hoặc dự án đầu tiên.
                </p>
              ) : (
                <div className="admin-list">
                  {posts.map((post) => {
                    const sp = spaces.find((s) => s.id === post.spaceId);
                    return (
                      <div className="admin-row" key={post.id}>
                        <div className="admin-row-info">
                          <strong>{post.title}</strong>
                          <small>
                            {sp ? sp.name : 'Chưa phân mảng'}
                            {post.subProject ? ` / ${post.subProject}` : ''}
                            {' · '}
                            Cập nhật: {formatDateTime(post.date)}
                            {post.files?.length ? ` · ${post.files.length} HTML` : ''}
                          </small>
                        </div>
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            className="btn secondary"
                            onClick={() => {
                              setPostError('');
                              setEditingPost({ ...post, files: [...(post.files || [])] });
                            }}
                          >
                            <Pencil aria-hidden="true" size={14} />
                            Sửa
                          </button>
                          <button
                            type="button"
                            className="btn danger"
                            onClick={() => handleDeletePost(post)}
                          >
                            <Trash2 aria-hidden="true" size={14} />
                            Xóa
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            <form onSubmit={handleSavePost} style={{ display: 'flex', flexDirection: 'column', gap: 18 }} noValidate>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2>{editingPost.id ? 'Chỉnh sửa bài viết' : 'Bài viết mới'}</h2>
                <button type="button" className="icon-btn" aria-label="Đóng trình soạn thảo" onClick={() => setEditingPost(null)}>
                  <X aria-hidden="true" size={18} />
                </button>
              </div>

              <div className="form-grid">
                <label className="field full">
                  Tiêu đề bài viết / Tên repo
                  <input
                    required
                    value={editingPost.title}
                    onChange={(e) => setEditingPost((p) => ({ ...p, title: e.target.value }))}
                    placeholder="VD: Túi đồ Game RPG v2 hoặc lucide-icons/lucide"
                  />
                </label>

                <label className="field">
                  Mảng dự án
                  <select
                    value={editingPost.spaceId}
                    onChange={(e) =>
                      setEditingPost((p) => ({ ...p, spaceId: e.target.value, subProject: '' }))
                    }
                  >
                    <option value="">Chưa phân mảng</option>
                    {spaces.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  Dự án con (nếu có)
                  {selectedSpaceObj?.subProjects?.length ? (
                    <select
                      value={editingPost.subProject || ''}
                      onChange={(e) =>
                        setEditingPost((p) => ({ ...p, subProject: e.target.value }))
                      }
                    >
                      <option value="">Không chọn</option>
                      {selectedSpaceObj.subProjects.map((sub) => (
                        <option key={sub} value={sub}>
                          {sub}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      value={editingPost.subProject || ''}
                      onChange={(e) =>
                        setEditingPost((p) => ({ ...p, subProject: e.target.value }))
                      }
                      placeholder="VD: Game RPG, Game Puzzle..."
                    />
                  )}
                </label>

                <label className="field">
                  Nhãn ngắn
                  <input
                    value={editingPost.tag || ''}
                    onChange={(e) => setEditingPost((p) => ({ ...p, tag: e.target.value }))}
                    placeholder="VD: SVG Icons, 2 phút đọc..."
                  />
                </label>

                <label className="field">
                  Liên kết ngoài (GitHub / Link demo)
                  <input
                    value={editingPost.externalUrl || ''}
                    onChange={(e) => setEditingPost((p) => ({ ...p, externalUrl: e.target.value }))}
                    placeholder="https://github.com/..."
                  />
                </label>

                <label className="field">
                  Mẫu banner bìa (khi chưa có ảnh)
                  <select
                    value={editingPost.coverPreset || 'aurora'}
                    onChange={(e) =>
                      setEditingPost((p) => ({ ...p, coverPreset: e.target.value }))
                    }
                  >
                    {BANNER_PRESETS.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  Ảnh bìa bài viết (tùy chọn)
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const img = e.target.files?.[0];
                      if (!img) return;
                      const reader = new FileReader();
                      reader.onload = () =>
                        setEditingPost((p) => ({ ...p, coverImage: String(reader.result || '') }));
                      reader.readAsDataURL(img);
                    }}
                  />
                </label>

                <label className="field full">
                  Mô tả ngắn
                  <input
                    value={editingPost.excerpt || ''}
                    onChange={(e) => setEditingPost((p) => ({ ...p, excerpt: e.target.value }))}
                    placeholder="1 câu ngắn gọn tóm tắt nội dung..."
                  />
                </label>

                <label className="field full">
                  Nội dung chi tiết
                  <textarea
                    rows={5}
                    value={editingPost.content || ''}
                    onChange={(e) => setEditingPost((p) => ({ ...p, content: e.target.value }))}
                    placeholder="Ghi chép, câu chuyện hoặc hướng dẫn..."
                  />
                </label>
              </div>

              <div
                className={`dropzone ${dragging ? 'dragging' : ''}`}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => { e.preventDefault(); setDragging(false); handleAddFiles(e.dataTransfer.files); }}
              >
                <Upload aria-hidden="true" size={22} />
                <strong>Kéo thả file HTML vào đây</strong>
                <p>
                  hoặc{' '}
                  <button type="button" onClick={() => fileInputRef.current?.click()}>
                    chọn file từ máy tính
                  </button>
                </p>
                <small>.html, .htm · Tối đa 10 MB/file · Tự động cập nhật ngày upload</small>
                <input
                  ref={fileInputRef}
                  type="file"
                  hidden
                  multiple
                  accept=".html,.htm"
                  onChange={(e) => { handleAddFiles(e.target.files); e.target.value = ''; }}
                />
              </div>

              <input
                ref={replaceInputRef}
                type="file"
                hidden
                accept=".html,.htm"
                onChange={(e) => { handleReplaceFile(e.target.files); e.target.value = ''; }}
              />

              {editingPost.files?.length > 0 && (
                <div className="admin-list">
                  {editingPost.files.map((file, idx) => (
                    <div className="admin-row" key={`${file.name}-${idx}`}>
                      <div className="admin-row-info">
                        <strong>{file.name}</strong>
                        <small>
                          {formatBytes(file.size)} · Upload: {formatDateTime(file.uploadedAt)}
                        </small>
                      </div>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="btn secondary"
                          aria-label={`Cập nhật file ${file.name}`}
                          onClick={() => {
                            replaceIndexRef.current = idx;
                            replaceInputRef.current?.click();
                          }}
                        >
                          <RefreshCw aria-hidden="true" size={14} />
                          Thay file
                        </button>
                        <button
                          type="button"
                          className="btn danger"
                          aria-label={`Bỏ file ${file.name}`}
                          onClick={() =>
                            setEditingPost((p) => ({
                              ...p,
                              files: p.files.filter((_, i) => i !== idx),
                            }))
                          }
                        >
                          <X aria-hidden="true" size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {postError && <p className="form-error" role="alert">{postError}</p>}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn secondary" onClick={() => setEditingPost(null)}>
                  Hủy
                </button>
                <button type="submit" className="btn primary">
                  <Check aria-hidden="true" size={16} />
                  Lưu bài viết
                </button>
              </div>
            </form>
          )}
        </section>
      )}

      {tab === 'spaces' && (
        <section className="admin-panel">
          <h2>Tạo mảng dự án mới</h2>
          <form onSubmit={handleCreateSpace} className="form-grid" noValidate>
            <label className="field">
              Tên mảng
              <input
                value={spaceName}
                onChange={(e) => setSpaceName(e.target.value)}
                placeholder="VD: Game tôi làm, Hệ thống tôi dựng, Repo hay dùng..."
              />
            </label>
            <label className="field">
              Kiểu hiển thị trên trang chủ
              <select value={spaceLayout} onChange={(e) => setSpaceLayout(e.target.value)}>
                <option value="visual">Visual Showcase (Game / Hệ thống / HTML)</option>
                <option value="repo">Thẻ Repo gọn (Repo hay dùng)</option>
                <option value="note">Thẻ Góc hay / Ghi chép</option>
              </select>
            </label>
            <label className="field full">
              Các dự án con bên trong (cách nhau bởi dấu phẩy, tùy chọn)
              <input
                value={spaceSubInput}
                onChange={(e) => setSpaceSubInput(e.target.value)}
                placeholder="VD: Game RPG, Game Puzzle, Mini Arcade"
              />
            </label>
            {spaceError && <p className="form-error field full" role="alert">{spaceError}</p>}
            <div className="field full" style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn primary">
                <FolderPlus aria-hidden="true" size={16} />
                Tạo mảng dự án
              </button>
            </div>
          </form>

          {spaces.length > 0 && (
            <div className="admin-list">
              {spaces.map((space) => (
                <div className="admin-row" key={space.id}>
                  <div className="admin-row-info">
                    <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <span className="s-dot" style={{ background: space.color }} />
                      {space.name}
                    </strong>
                    <small>
                      Kiểu: {space.layout}
                      {space.subProjects?.length ? ` · Con: ${space.subProjects.join(', ')}` : ''}
                    </small>
                  </div>
                  <button type="button" className="btn danger" onClick={() => handleDeleteSpace(space)}>
                    <Trash2 aria-hidden="true" size={14} />
                    Xóa
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === 'profile' && (
        <section className="admin-panel">
          <h2>Thông tin cá nhân hiển thị trên Blog</h2>
          <form onSubmit={handleSaveProfile} className="form-grid">
            <label className="field">
              Tên thương hiệu (Header)
              <input
                value={profileDraft.brand}
                onChange={(e) => setProfileDraft((p) => ({ ...p, brand: e.target.value }))}
              />
            </label>
            <label className="field">
              Ký tự Avatar
              <input
                maxLength={2}
                value={profileDraft.avatarChar}
                onChange={(e) => setProfileDraft((p) => ({ ...p, avatarChar: e.target.value }))}
              />
            </label>
            <label className="field">
              Tên tác giả
              <input
                value={profileDraft.name}
                onChange={(e) => setProfileDraft((p) => ({ ...p, name: e.target.value }))}
              />
            </label>
            <label className="field">
              Vai trò
              <input
                value={profileDraft.role}
                onChange={(e) => setProfileDraft((p) => ({ ...p, role: e.target.value }))}
              />
            </label>
            <label className="field">
              Tiêu đề Banner trang chủ
              <input
                value={profileDraft.bannerTitle || ''}
                onChange={(e) => setProfileDraft((p) => ({ ...p, bannerTitle: e.target.value }))}
                placeholder="VD: Game, Code & Những thứ hay ho."
              />
            </label>
            <label className="field">
              Mẫu màu Banner trang chủ
              <select
                value={profileDraft.bannerPreset || 'aurora'}
                onChange={(e) => setProfileDraft((p) => ({ ...p, bannerPreset: e.target.value }))}
              >
                {BANNER_PRESETS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="field full">
              Ảnh nền Banner trang chủ (tùy chọn, tải ảnh từ máy)
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const img = e.target.files?.[0];
                  if (!img) return;
                  const reader = new FileReader();
                  reader.onload = () =>
                    setProfileDraft((p) => ({ ...p, bannerImage: String(reader.result || '') }));
                  reader.readAsDataURL(img);
                }}
              />
            </label>
            <label className="field full">
              Giới thiệu ngắn (Bio)
              <textarea
                rows={3}
                value={profileDraft.bio}
                onChange={(e) => setProfileDraft((p) => ({ ...p, bio: e.target.value }))}
              />
            </label>
            <label className="field full">
              Trạng thái “Hiện tại”
              <input
                value={profileDraft.nowText}
                onChange={(e) => setProfileDraft((p) => ({ ...p, nowText: e.target.value }))}
              />
            </label>
            <label className="field full">
              Công nghệ đang dùng chính (cách nhau bằng dấu phẩy)
              <input
                value={profileDraft.tagsText}
                onChange={(e) => setProfileDraft((p) => ({ ...p, tagsText: e.target.value }))}
              />
            </label>
            <label className="field full">
              Công nghệ cần cập nhật / đang nghiên cứu (cách nhau bằng dấu phẩy)
              <input
                value={profileDraft.learningText}
                onChange={(e) => setProfileDraft((p) => ({ ...p, learningText: e.target.value }))}
                placeholder="VD: WebGPU, Cloudflare R2, AI Agents..."
              />
            </label>
            <label className="field full">
              Thành tựu &amp; Dấu ấn (mỗi dòng theo mẫu: Số/Nhãn | Tiêu đề | Mô tả ngắn)
              <textarea
                rows={4}
                value={profileDraft.achievementsText}
                onChange={(e) => setProfileDraft((p) => ({ ...p, achievementsText: e.target.value }))}
              />
            </label>
            <label className="field">
              GitHub URL
              <input
                value={profileDraft.githubUrl}
                onChange={(e) => setProfileDraft((p) => ({ ...p, githubUrl: e.target.value }))}
                placeholder="https://github.com/..."
              />
            </label>
            <label className="field">
              Email
              <input
                value={profileDraft.email}
                onChange={(e) => setProfileDraft((p) => ({ ...p, email: e.target.value }))}
                placeholder="hello@example.com"
              />
            </label>
            <div className="field full" style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn primary">
                <Check aria-hidden="true" size={16} />
                Lưu hồ sơ
              </button>
            </div>
          </form>
        </section>
      )}

      {tab === 'storage' && (
        <section className="admin-panel">
          <h2>Bộ nhớ trình duyệt (IndexedDB)</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
            Toàn bộ bài viết, mảng dự án, hồ sơ và tệp HTML đang được lưu cục bộ trên trình duyệt này.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn secondary"
              onClick={() => {
                exportBackupJson({ posts, spaces, profile });
                onNotify('Đã xuất bản sao lưu JSON');
              }}
            >
              <Download aria-hidden="true" size={15} />
              Xuất bản sao lưu
            </button>
            <label className="btn secondary" style={{ cursor: 'pointer' }}>
              <Upload aria-hidden="true" size={15} />
              Khôi phục bản sao lưu
              <input
                type="file"
                accept=".json"
                className="sr-only"
                onChange={handleRestoreBackup}
              />
            </label>
          </div>
          <div className="admin-row" style={{ marginTop: 8 }}>
            <div className="admin-row-info">
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <Cloud aria-hidden="true" size={16} />
                Cloudflare R2 (Chưa kết nối)
              </strong>
              <small>Cần backend cấp presigned URL và cấu hình CORS trước khi đồng bộ lên đám mây.</small>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
