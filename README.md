# Website Nitro Fuel Lab

Địa chỉ: https://nitro-fuel-lab.github.io

Nội dung nằm trong `src/content`, mỗi bài báo, thành viên hay sự kiện là một tệp riêng. Khi nhánh `main` thay đổi, GitHub tự kiểm tra rồi đăng lại trang. Nếu nội dung sai định dạng, bản mới không được đăng và bản cũ vẫn chạy.

## Cập nhật tin mới

### 1. Thêm bài báo bằng DOI

1. Mở tab **Actions** của kho này, chọn **Add a paper** ở cột trái.
2. Bấm **Run workflow**, dán DOI, bấm nút **Run workflow** màu xanh.

Tên bài, tác giả, tạp chí và ngày được lấy từ Crossref. Bài được đăng thẳng lên trang và tự hiện trong News.

### 2. Nhắn Claude Code

Mở [claude.ai/code](https://claude.ai/code), chọn kho `Nitro-Fuel-Lab.github.io` rồi nhắn, ví dụ:

- “Thêm bài DOI 10.xxxx/xxxx, đánh dấu nổi bật”
- “Thêm seminar ngày 12/3/2027 tại phòng A1, người trình bày là …”
- “Thêm hợp tác với nhóm …, nội dung …, từ tháng 5/2026”

Claude tạo một pull request. Xem lại rồi bấm **Merge pull request** để đăng.

### 3. Điền biểu mẫu

1. Mở [app.pagescms.org](https://app.pagescms.org), đăng nhập bằng GitHub và cho phép truy cập kho này (chỉ làm lần đầu).
2. Chọn mục cần sửa ở cột trái, ví dụ **Members** hay **Photos**, điền rồi bấm **Save**.

Bấm Save là đăng luôn, không qua bước duyệt. Có thể mời thành viên khác qua email, họ không cần tài khoản GitHub.

### Tự dò bài báo mới

Sáng thứ Hai hằng tuần, GitHub tra OpenAlex theo ORCID của các thành viên. Bài chưa có trên trang được liệt kê ở tab **Issues**, trong mục “New papers to check”. Muốn thêm bài nào thì dán DOI của bài đó vào **Add a paper**.

GitHub tắt lịch này nếu kho không có thay đổi nào trong 60 ngày. Bật lại ở **Actions → Look for new papers → Enable workflow**.

## Những điều nên biết

- **Tên tác giả in đậm:** nếu tên trên bài báo khác tên trong Members (ví dụ viết tắt), thêm cách viết đó vào ô “Other spellings used on papers”.
- **Thành viên rời nhóm:** điền năm vào ô “Year left”, người đó tự chuyển xuống Alumni.
- **Nội dung mẫu:** mục có nhãn “Sample” là nội dung tạm, xóa hoặc thay dần. Khi đã thay hết, tắt “Preview mode” trong mục **Lab name and contact** để bỏ thanh thông báo và cho Google tìm thấy trang.
- **Kho này công khai:** không đưa lên số điện thoại riêng, kết quả chưa công bố hay ảnh chưa được người trong ảnh đồng ý.

## Chạy trên máy tính (không bắt buộc)

Cần Node.js 22.23.4 trở lên.

```
npm install
npm run dev
```

## Đổi sang tên miền riêng

Sau khi mua tên miền, nhập vào **Settings → Pages → Custom domain**, sửa `site` trong `astro.config.mjs` và địa chỉ trong `public/robots.txt`. Giao diện và nội dung giữ nguyên.
