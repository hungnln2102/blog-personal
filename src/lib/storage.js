const DB_NAME = 'folio-journal';
const DB_VERSION = 1;
const STORE_NAME = 'workspace';

export const SPACE_COLORS = [
  '#34d399',
  '#38bdf8',
  '#fbbf24',
  '#a78bfa',
  '#fb7185',
  '#2dd4bf',
  '#f97316',
  '#818cf8',
];

export const BANNER_PRESETS = [
  {
    id: 'aurora',
    label: 'Aurora Emerald',
    bg: 'radial-gradient(circle at 18% 20%, rgba(52, 211, 153, 0.42), transparent 52%), radial-gradient(circle at 82% 80%, rgba(56, 189, 248, 0.36), transparent 55%), linear-gradient(135deg, #09131c 0%, #0a0d16 100%)',
  },
  {
    id: 'nebula',
    label: 'Violet Nebula',
    bg: 'radial-gradient(circle at 80% 20%, rgba(167, 139, 250, 0.45), transparent 52%), radial-gradient(circle at 20% 85%, rgba(251, 113, 133, 0.32), transparent 55%), linear-gradient(135deg, #140d24 0%, #090a12 100%)',
  },
  {
    id: 'cyber',
    label: 'Electric Ocean',
    bg: 'radial-gradient(circle at 75% 25%, rgba(56, 189, 248, 0.45), transparent 52%), radial-gradient(circle at 15% 80%, rgba(99, 102, 241, 0.35), transparent 55%), linear-gradient(135deg, #081224 0%, #070912 100%)',
  },
  {
    id: 'sunset',
    label: 'Warm Amber',
    bg: 'radial-gradient(circle at 20% 25%, rgba(251, 191, 36, 0.38), transparent 52%), radial-gradient(circle at 85% 75%, rgba(249, 115, 22, 0.32), transparent 55%), linear-gradient(135deg, #1b1109 0%, #0b0a10 100%)',
  },
];

export const DEFAULT_PROFILE = {
  brand: 'hưng.',
  headingPrefix: 'Không gian của',
  headingAccent: 'Hưng',
  bannerTitle: 'Xây dựng Game, Hệ thống & Sản phẩm số.',
  bannerSubtitle: 'Trang cá nhân lưu giữ thành tựu, các dự án đang làm và công nghệ tôi đang cập nhật.',
  bannerPreset: 'aurora',
  bannerImage: '',
  name: 'Nguyễn Hưng',
  avatarChar: 'H',
  role: 'Game & System Builder',
  bio: 'Tập trung thiết kế game, dựng hệ thống web và nghiên cứu công nghệ mới.',
  nowText: 'Đang phát triển Game RPG v2 & cập nhật công nghệ web.',
  tags: ['React / Vite', 'JavaScript', 'Game Design', 'UI Motion'],
  learningTech: ['WebGPU / Shaders', 'Cloudflare R2', 'AI Agents', 'Rust / WASM'],
  achievements: [
    { value: '10+', title: 'Dự án cá nhân', detail: 'Game, công cụ web & bản mẫu HTML' },
    { value: '03', title: 'Hệ thống tự dựng', detail: 'Kiến trúc lưu trữ & giao diện tối ưu' },
    { value: '2026', title: 'Đang phát triển', detail: 'Game RPG v2 & Personal Studio' },
  ],
  githubUrl: '',
  email: '',
  linkedinUrl: '',
};

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        request.result.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function readBlogData() {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const postsReq = store.get('posts');
    const spacesReq = store.get('spaces');
    const profileReq = store.get('profile');

    let posts;
    let spaces;
    let profile;

    postsReq.onsuccess = () => { posts = postsReq.result; };
    spacesReq.onsuccess = () => { spaces = spacesReq.result; };
    profileReq.onsuccess = () => { profile = profileReq.result; };

    tx.oncomplete = () => {
      db.close();
      resolve({
        posts: Array.isArray(posts) ? posts : [],
        spaces: Array.isArray(spaces) ? spaces : [],
        profile: profile && typeof profile === 'object' ? { ...DEFAULT_PROFILE, ...profile } : { ...DEFAULT_PROFILE },
      });
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function writeBlogData({ posts, spaces, profile }) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    if (Array.isArray(posts)) store.put(posts, 'posts');
    if (Array.isArray(spaces)) store.put(spaces, 'spaces');
    if (profile && typeof profile === 'object') store.put(profile, 'profile');
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export function formatDate(dateString) {
  if (!dateString) return '';
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(dateString));
}

export function formatDateTime(dateString) {
  if (!dateString) return '';
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateString));
}

export function formatBytes(size) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}

export function downloadHtmlFile(file) {
  const blob = new Blob([file.html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportBackupJson(data) {
  const payload = JSON.stringify({ version: 2, ...data }, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `blog-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function validateBackupPayload(data) {
  if (!data || (data.version !== 2 && data.version !== 1) || !Array.isArray(data.posts)) {
    return false;
  }
  const ids = new Set();
  for (const post of data.posts) {
    if (
      !post ||
      typeof post.id !== 'string' ||
      typeof post.title !== 'string' ||
      !Array.isArray(post.files)
    ) {
      return false;
    }
    if (ids.has(post.id)) return false;
    ids.add(post.id);
    for (const file of post.files) {
      if (!file || typeof file.name !== 'string' || typeof file.html !== 'string' || !Number.isFinite(file.size)) {
        return false;
      }
    }
  }
  return true;
}

export function injectPreviewCleanStyle(html) {
  const cleanCss = '<style>html,body{overflow:hidden !important;}</style>';
  if (html.includes('</head>')) return html.replace('</head>', `${cleanCss}</head>`);
  return `${cleanCss}${html}`;
}
