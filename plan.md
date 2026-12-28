# Kế hoạch kỹ thuật

- Workspace khởi đầu trống; không có components, helper hay Git để tái sử dụng.
- React + Vite, Lucide cho icon, CSS responsive nền tối; một luồng component dùng chung cho tạo/sửa bài. Chỉnh bảng màu trực tiếp trong stylesheet hiện có.
- IndexedDB lưu bài và nội dung HTML; chỉ cập nhật trạng thái thành công sau khi transaction hoàn tất.
- Preview thẻ: sandbox rỗng. Trình xem: sandbox allow-scripts, không allow-same-origin; không dùng dangerouslySetInnerHTML cho bài viết.
- Bộ sưu tập cố định; tìm kiếm, sắp xếp, yêu thích, lưới/danh sách, xuất/khôi phục JSON có xác nhận thay thế.
- Kiểm tra build và smoke test trên trình duyệt: tạo bài, nhập file, tải lại, xem HTML, lọc, responsive.
- Giai đoạn R2: backend cấp presigned URL, frontend PUT trực tiếp, CORS giới hạn origin, lưu metadata bài phía server và xác thực truy cập. Chưa thực hiện giai đoạn này.

## Thiết kế lại được yêu cầu ngày 28/12/2026
- Skill đã có sẵn, được chuyển bên ngoài sang kho chung `../core-agents/plugins/dept-frontend/skills/ui-ux-pro-max` trong phiên; workspace nạp qua `.agents/plugins.json`. Đã chạy lại script và so hash SKILL.md tại vị trí mới. Không khôi phục hoặc ghi đè cấu hình .agents của người dùng.
- Tra cứu design system cho blog/editorial và knowledge library: chọn nền tảng Swiss/minimal, không áp dụng pattern kể chuyện/FAQ vì không phù hợp chức năng thư viện.
- Tra cứu typography xác nhận Be Vietnam Pro phù hợp tiếng Việt; giữ font này. Tạo semantic tokens dark riêng theo sở thích người dùng, kiểm tra tương phản bằng công thức WCAG.
- Viết lại stylesheet tại chỗ, tái sử dụng hình minh họa Cover. Cập nhật header, vùng giới thiệu và chỉ báo tổng quan.
- Bổ sung focus containment, Escape theo lớp, kích thước nút và trạng thái aria-pressed cho điều khiển được chọn.
- Nghiệm thu: build, luồng lưu/mở HTML cũ, ảnh desktop/mobile, overflow tại 4 kích thước và bàn phím trong hộp thoại.

## Hướng thực thi sau phản hồi dựng lại toàn bộ
- Tra cứu skill `editorial typography dark` trả về Editorial Grid / Magazine; typography trả về Vietnamese Friendly và Minimalist Monochrome Editorial. Dùng bố cục biên tập, serif cho tiêu đề và sans tiếng Việt cho controls/nội dung.
- Thay toàn bộ layout App và stylesheet tại chỗ. Bỏ thành phần Cover giả; chỉ hiển thị preview khi bài có file HTML thật.
- Bài nổi bật lấy từ post mới nhất, hiển thị tiêu đề và trích đoạn từ dữ liệu lưu. Danh sách bài mặc định là mục lục theo hàng; chế độ lưới vẫn dùng cùng dữ liệu/components.
- Giữ Editor, lưu trữ IndexedDB, sandbox, sao lưu và bộ kiểm tra hành vi. Cập nhật kiểm tra layout để dùng tiêu đề/điều hướng mới.

## Điều chỉnh sau phản hồi “thô quá”
- Giữ engine React/IndexedDB và form/viewer; thay layout trình bày và stylesheet tại chỗ.
- Hệ nền slate tối, chữ sans tiếng Việt, accent xanh xám, radius 10–16px, viền nhẹ và phản hồi hover có kiểm soát.
- Trang chính gồm điều hướng ngang gọn, header chức năng, bộ lọc bộ sưu tập, bài gần nhất, các bài yêu thích thật và lưới bài viết.
- Kiểm tra lại các luồng cũ, tương phản token và bố cục 375/768/1024/1440px; xem ảnh thực tế trước bàn giao.
