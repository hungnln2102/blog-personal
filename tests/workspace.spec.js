import { test, expect } from '@playwright/test';

test('trang chủ thuần đọc không có nút quản trị; quản lý qua /#/admin, upload HTML và xem sandbox', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));

  await page.goto('/');
  await expect(page.locator('.site-header')).toBeVisible();
  await expect(page.locator('.profile-rail')).toBeVisible();
  await expect(page.locator('.site-footer')).toBeVisible();
  await expect(page.getByRole('button', { name: /Viết bài|Đăng bài|Xóa|Sửa/ })).toHaveCount(0);

  // Vào trang quản trị riêng /#/admin
  await page.goto('/#/admin');
  await expect(page.getByRole('heading', { name: 'Quản lý Blog & Dự án' })).toBeVisible();

  // Tạo 2 mảng khác nhau: Game tôi làm (visual) & Repo hay dùng (repo)
  await page.getByRole('tab', { name: /Mảng dự án/ }).click();
  await page.getByLabel('Tên mảng').fill('Game tôi làm');
  await page.getByLabel('Kiểu hiển thị trên trang chủ').selectOption('visual');
  await page.getByLabel(/Các dự án con/).fill('Game RPG, Game Puzzle');
  await page.getByRole('button', { name: 'Tạo mảng dự án' }).click();
  await expect(page.locator('.admin-row', { hasText: 'Game tôi làm' })).toBeVisible();

  await page.getByLabel('Tên mảng').fill('Repo hay dùng');
  await page.getByLabel('Kiểu hiển thị trên trang chủ').selectOption('repo');
  await page.getByRole('button', { name: 'Tạo mảng dự án' }).click();
  await expect(page.locator('.admin-row', { hasText: 'Repo hay dùng' })).toBeVisible();

  // Đăng bài Game RPG kèm file HTML và kiểm tra chặn file sai loại
  await page.getByRole('tab', { name: /Bài viết & Dự án/ }).click();
  await page.getByRole('button', { name: 'Viết bài mới' }).click();
  await page.locator('.dropzone input').setInputFiles({
    name: 'invalid.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('bad'),
  });
  await expect(page.getByRole('alert')).toContainText('Chỉ hỗ trợ file .html');

  await page.getByLabel(/Tiêu đề bài viết/).fill('HUD Chiến đấu Game RPG v2');
  await page.getByLabel('Mảng dự án').selectOption({ label: 'Game tôi làm' });
  await page.getByLabel(/Dự án con/).selectOption('Game RPG');
  await page.getByLabel('Mô tả ngắn').fill('Bản mẫu HTML tương tác trực tiếp.');
  await page.getByLabel('Nội dung chi tiết').fill('Chi tiết quá trình tối ưu HUD chiến đấu.');
  await page.locator('.dropzone input').setInputFiles({
    name: 'hud-v2.html',
    mimeType: 'text/html',
    buffer: Buffer.from(
      '<!doctype html><html lang="vi"><body style="margin:0;padding:24px;font-family:system-ui;background:#0a121d;color:#f8fafc"><h1>RPG HUD v2</h1><button onclick="this.textContent=\'Đã chạy JS\'">Thử bấm</button></body></html>'
    ),
  });
  await expect(page.locator('.admin-row', { hasText: 'hud-v2.html' })).toContainText('Upload:');
  await page.getByRole('button', { name: 'Lưu bài viết' }).click();

  // Đăng thêm 1 bài Repo hay dùng
  await page.getByRole('button', { name: 'Viết bài mới' }).click();
  await page.getByLabel(/Tiêu đề bài viết/).fill('lucide-icons/lucide');
  await page.getByLabel('Mảng dự án').selectOption({ label: 'Repo hay dùng' });
  await page.getByLabel('Nhãn ngắn').fill('SVG Icons');
  await page.getByLabel('Mô tả ngắn').fill('Bộ icon nét mảnh cho mọi dự án React.');
  await page.getByRole('button', { name: 'Lưu bài viết' }).click();

  // Quay lại trang Blog công khai
  await page.getByRole('button', { name: 'Xem trang Blog' }).click();
  await expect(page.locator('.hero-story')).toContainText('HUD Chiến đấu Game RPG v2');
  await expect(page.locator('.repo-card')).toContainText('lucide-icons/lucide');
  await page.screenshot({ path: 'artifacts/blog-desktop.png', fullPage: true });

  // Tải lại trang kiểm tra giữ dữ liệu IndexedDB
  await page.reload();
  await expect(page.locator('.hero-story')).toContainText('HUD Chiến đấu Game RPG v2');

  // Lọc mảng Game tôi làm và kiểm tra chip dự án con
  await page.locator('.spaces-card').getByRole('button', { name: /Game tôi làm/ }).click();
  await expect(page.locator('.sub-chip', { hasText: 'Game RPG' })).toBeVisible();
  await expect(page.locator('.sub-chip', { hasText: 'Game Puzzle' })).toBeVisible();

  // Mở chi tiết bài viết, chạy JS trong iframe sandbox và chuyển khung Mobile
  await page.locator('.showcase-item').first().click();
  const frame = page.locator('.studio-stage iframe');
  await expect(frame).toHaveAttribute('sandbox', 'allow-scripts');
  await frame.scrollIntoViewIfNeeded();
  const iframeBtn = page.frameLocator('.studio-stage iframe').getByRole('button');
  await expect(page.frameLocator('.studio-stage iframe').getByRole('heading')).toHaveText('RPG HUD v2');
  await iframeBtn.dispatchEvent('click');
  await expect(iframeBtn).toHaveText('Đã chạy JS');
  await page.getByRole('button', { name: 'Mobile', exact: true }).click();
  await expect(frame).toHaveClass('mobile');
  await expect(page.locator('.studio-foot')).toContainText('Upload:');
  await page.keyboard.press('Escape');

  // Kiểm tra Command Palette ⌘K
  await page.getByRole('button', { name: 'Tìm nhanh bài viết và dự án' }).click();
  await page.getByLabel('Từ khóa tìm nhanh').fill('lucide');
  await expect(page.locator('.cmd-item', { hasText: 'lucide-icons/lucide' })).toBeVisible();
  await page.keyboard.press('Escape');

  expect(errors).toEqual([]);
});

test('responsive không tràn ngang 4 kích thước, landscape và tương phản đạt chuẩn', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');

  for (const width of [375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 960 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await expect(page.locator('.site-header')).toBeVisible();
    await expect(page.locator('.site-footer')).toBeVisible();
    if (width === 375) {
      await page.screenshot({ path: 'artifacts/blog-mobile.png', fullPage: true });
    }
  }

  await page.setViewportSize({ width: 844, height: 390 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  const colors = await page.evaluate(() => {
    const s = getComputedStyle(document.documentElement);
    return Object.fromEntries(
      ['--background', '--surface', '--surface-raised', '--text', '--text-secondary', '--text-muted', '--accent', '--on-accent'].map(
        (k) => [k, s.getPropertyValue(k).trim()]
      )
    );
  });
  const luminance = (hex) => {
    const c = [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
  };
  for (const [fg, bg] of [
    ['--text', '--background'],
    ['--text-secondary', '--surface'],
    ['--text-muted', '--surface-raised'],
    ['--on-accent', '--accent'],
  ]) {
    const a = luminance(colors[fg]);
    const b = luminance(colors[bg]);
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  }
});
