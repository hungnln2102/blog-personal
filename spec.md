# Folio — Blog lưu trữ dự án

## Phạm vi đã được duyệt
Người dùng muốn một website gần với blog để lưu dữ liệu dự án, đính kèm HTML và mở ngay trên web. Người dùng xác nhận triển khai sau bản đề xuất, với điều chỉnh ưu tiên blog dự án.

Giai đoạn này: giao diện React tương tác, lưu cục bộ bằng IndexedDB. Cloudflare R2 là giai đoạn kết nối tiếp theo; không hiển thị upload giả hoặc yêu cầu nhập khóa bí mật trên giao diện.

## Tiêu chí nghiệm thu
```gherkin
Scenario: Lưu bài dự án
  Given người dùng mở trình soạn bài
  When nhập tiêu đề, nội dung và lưu
  Then bài xuất hiện trong thư viện và còn sau khi tải lại trang

Scenario: Nhập và xem HTML
  Given người dùng đính kèm file HTML vào bài viết
  When lưu bài và bấm mở file
  Then HTML hiển thị trong iframe cách ly ngay trên website
  And có thể đổi khung desktop, tablet và mobile

Scenario: Tìm và quản lý bài viết
  Given thư viện có các bài viết
  When tìm kiếm, lọc bộ sưu tập hoặc chọn yêu thích
  Then chỉ các bài phù hợp xuất hiện

Scenario: Phản hồi file không hợp lệ
  Given người dùng mở trình soạn bài
  When nhập file không phải HTML hoặc lớn hơn 10 MB
  Then giao diện thông báo lỗi và không nhận file đó
```

## Ranh giới
- Giao diện mặc định nền tối theo điều chỉnh của người dùng; nền than, thẻ tối và điểm nhấn xanh dịu. Nội dung HTML do người dùng nhập giữ nguyên màu gốc.
- Không kết nối R2 thật hoặc triển khai công khai khi chưa có cấu hình.
- Không nhúng credentials vào frontend.
- Không thêm quyền same-origin cho HTML do người dùng nhập.
- HTML có đường dẫn tài nguyên tương đối cần được đóng gói/tổ chức riêng ở giai đoạn sau.
- Không sửa đổi bộ nhớ ngoài workspace.

## Thiết kế lại với UI UX Pro Max — 28/12/2026
Người dùng yêu cầu trực tiếp cài và áp dụng skill UI UX Pro Max, tiếp tục giữ nền tối. Đã xác minh skill có đủ scripts/data/references và chạy được công cụ tìm kiếm; không ghi đè bản đã có. Trong phiên, cấu hình bên ngoài chuyển skill từ thư mục toàn cục sang kho chung `../core-agents/plugins/dept-frontend/skills/ui-ux-pro-max`, được workspace nạp qua `.agents/plugins.json`. Đã xác minh lại hash SKILL.md không đổi và script vẫn chạy được tại vị trí mới.

- Hướng thiết kế: thư viện tri thức cá nhân với bố cục blog biên tập; nền than trung tính, màu lime cho hành động chính, typography hỗ trợ tiếng Việt.
- Tăng cỡ chữ, chuẩn hóa semantic tokens, hệ khoảng cách và phản hồi tương tác. Giữ toàn bộ bài viết, IndexedDB và luồng nhập/xem HTML.
- Tái sử dụng App, Cover, Editor và storage.js. Không tạo ứng dụng hoặc stylesheet thay thế song song.

```gherkin
Scenario: Giao diện nền tối nhất quán
  Given người dùng mở thư viện, bài viết, trình soạn thảo hoặc cài đặt
  When thao tác trên desktop và mobile
  Then giao diện có nền tối và chữ đủ tương phản
  And nội dung không tràn ngang tại 375, 768, 1024 và 1440 px

Scenario: Điều hướng bàn phím trong hộp thoại
  Given người dùng mở hộp thoại
  When bấm Tab hoặc Shift Tab
  Then tiêu điểm nằm trong hộp thoại
  And Escape đóng lớp hiện tại

Scenario: Bảo toàn luồng lưu trữ
  Given người dùng lưu bài có file HTML
  When tải lại trang và mở file
  Then bài và file vẫn còn
  And HTML vẫn chạy trong iframe cách ly
```

## Điều chỉnh mới nhất: dựng lại toàn bộ giao diện
Người dùng đánh giá bản vừa dựng còn “đậm chất AI” và yêu cầu đập đi xây lại toàn bộ. Bản thiết kế mới thay thế hoàn toàn bố cục ứng dụng: bỏ sidebar desktop, banner khẩu hiệu, ảnh bìa mô phỏng và bảng thống kê dạng dashboard.

- Kiến trúc trình bày: masthead ngang, typography biên tập, bài mới nhất dùng nội dung thật, mục lục bài dạng hàng và chỉ mục bộ sưu tập.
- Tông màu: than trung tính, chữ giấy ngà, nhấn cam đất tiết chế. Không lime, gradient, glow hoặc thẻ trang trí.
- Giữ luồng quản lý bài, file HTML và dữ liệu đã lưu. Trình đọc trở thành trang đọc dạng tài liệu; trình soạn thảo theo cùng hệ chữ và đường kẻ.
- Nghiệm thu giao diện mới thay thế hình thức cũ; kiểm tra lại responsive, bàn phím và lưu/mở HTML như các kịch bản trên.

## Phản hồi hiện hành: giao diện còn thô
Người dùng yêu cầu thiết kế lại vì bản biên tập serif còn thô. Hướng mới là thư viện dự án hiện đại, tối màu, sans-serif, bề mặt phân lớp và bo góc nhẹ; thay masthead/tạp chí và mục lục đường kẻ bằng điều hướng gọn, bộ sưu tập dạng bộ lọc, bài gần nhất và thẻ nội dung. Tiếp tục không thay dữ liệu, schema hoặc luồng R2. Chỉ hiển thị danh sách yêu thích từ dữ liệu thật.
