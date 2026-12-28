# Folio — Design System (Master)

## Định hướng tổng thể
Xây dựng lại toàn bộ **Folio** theo hướng **Obsidian Developer Studio & Personal HTML Archive**, kết hợp kết quả tra cứu từ skill `ui-ux-pro-max`:
- **Style**: Dark Mode (OLED-friendly obsidian) — độ sâu bề mặt phân lớp rõ ràng, viền hairline sắc nét, không dùng glow neon trang trí hay dashboard widget sáo rỗng.
- **Typography**:
  - UI & Editorial: `Be Vietnam Pro` (xác minh từ *Vietnamese Friendly* trong `typography.csv`, hỗ trợ dấu tiếng Việt tối ưu).
  - Technical Metadata / HTML Badges / Shortcuts: `JetBrains Mono` (xác minh từ *Developer Studio Dark Mode* trong `typography.csv`).
- **Accent Strategy**: Emerald `#34D399` (gợi cảm giác "Run / Live Preview" cho tệp HTML) kết hợp chữ đậm `#062319` trên nút chính để đạt tương phản cao (> 9:1).

## Semantic Color Tokens
| Token | Value | Vai trò |
|---|---|---|
| `--background` | `#0b0d12` | Nền trang chính |
| `--surface` | `#131720` | Thẻ bài viết, panel chính |
| `--surface-raised` | `#1b212e` | Bề mặt nổi, thanh công cụ, input, modal header |
| `--surface-hover` | `#222938` | Trạng thái hover cho surface/button |
| `--border` | `#262f40` | Viền mảnh mặc định |
| `--border-strong` | `#364258` | Viền khi hover hoặc phân tách khu vực |
| `--text` | `#f1f5f9` | Chữ tiêu đề & nội dung chính |
| `--text-secondary` | `#b4c0d2` | Chữ mô tả, đoạn tóm tắt |
| `--text-muted` | `#8e9db5` | Metadata, ngày tháng, kích thước file |
| `--accent` | `#34d399` | Hành động chính (CTA), trạng thái active |
| `--accent-hover` | `#6ee7b7` | Hover cho hành động chính |
| `--on-accent` | `#062319` | Chữ & icon trên nền accent |
| `--danger` | `#f87171` | Hành động xóa & thông báo lỗi |
| `--warning` | `#fbbf24` | Đánh dấu yêu thích (Star) |

### Collection Accent Palette (chỉ dùng cho badge/icon/dot)
- **Sản phẩm**: `#34d399`
- **Thiết kế**: `#a78bfa`
- **Lập trình**: `#38bdf8`
- **Ghi chép**: `#fbbf24`

## Spacing, Radius & Motion
- **Spacing scale**: 4 / 8 / 12 / 16 / 20 / 24 / 32 / 48 px.
- **Radius**: `8px` (controls, inputs, chips), `12px` (cards, panels), `16px` (spotlight, modals).
- **Motion**: Subtle deceleration (`cubic-bezier(0.16, 1, 0.3, 1)`), 150–220ms; vô hiệu hóa hoàn toàn dưới `@media (prefers-reduced-motion: reduce)`.

## Accessibility & UX Contracts
- Tương phản tối thiểu ≥ 4.5:1 cho toàn bộ cặp foreground/background (chữ chính đạt > 15:1).
- Focus ring rõ ràng (`2px solid var(--accent)`, `outline-offset: 2px`), `scroll-padding-top` để header không che focus.
- Dialog/Modal bắt buộc dùng focus trap (`Tab` / `Shift+Tab`), đóng bằng `Escape` và trả focus về phần tử mở.
- Nút Submit không pre-disable; kiểm tra dữ liệu khi gửi và báo lỗi gần trường nhập (`role="alert"`).
- Không tràn ngang tại `375px`, `768px`, `1024px`, `1440px` và landscape `844×390`.
- Iframe xem HTML luôn chạy với `sandbox="allow-scripts"` và `referrerPolicy="no-referrer"`, bảo toàn màu gốc của HTML.
