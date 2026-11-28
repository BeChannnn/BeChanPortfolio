# Portfolio Game Designer — Trần Thị Thủy Tiên

Website tĩnh, tự dựng từ các file Markdown. **Bạn chỉ sửa trong `content/` và `public/cv/`.** Không cần sửa code để thêm game, đổi ảnh hay cập nhật kinh nghiệm.

```
content/
  profile.md                  tên, chức danh, câu giới thiệu, liên hệ + đoạn "About"
  profile.webp                ảnh chân dung ở mục About
  experience.md               kinh nghiệm + học vấn
  skills.md                   kỹ năng
  projects/
    grill-stack/              ← 1 thư mục = 1 game (tên thư mục = đường dẫn: /projects/grill-stack/)
      index.md                toàn bộ nội dung game
      cover.webp              ảnh đại diện
      images/                 screenshot (01.webp, 02.webp, ...)
public/cv/                    đặt file CV (.pdf) vào đây
src/style.css, src/site.js    giao diện (chỉ sửa khi muốn đổi màu/bố cục)
scripts/build.mjs             trình dựng website (không cần sửa)
dist/                         bản website được dựng ra (tự sinh, KHÔNG sửa tay)
firebase.json, .firebaserc    cấu hình đăng lên Firebase
```

**Thư mục mã nguồn bạn dùng để sửa là toàn bộ thư mục này (chủ yếu `content/`).** ZIP không kèm `dist/`; lệnh `npm run deploy` sẽ tự dựng bản mới trước khi đăng.

## 1. Mở trong VS Code và xem thử trên máy

Cài một lần: [Node.js bản LTS](https://nodejs.org) và [VS Code](https://code.visualstudio.com).

1. Giải nén ZIP. Trong VS Code: **File → Open Folder…** → chọn thư mục `tien-portfolio`.
2. Mở Terminal: **Terminal → New Terminal**.
3. Lần đầu chạy: `npm install`
4. Xem thử: `npm run dev` → mở http://localhost:5173. Mỗi lần bạn **lưu file**, trang tự dựng lại; chỉ cần tải lại trình duyệt (F5). Dừng bằng `Ctrl + C`.

## 2. Sửa giới thiệu, kinh nghiệm, liên hệ, CV

| Muốn sửa | File |
|---|---|
| Tên, chức danh, câu giới thiệu ở đầu trang, email, điện thoại, LinkedIn | phần giữa hai dòng `---` trong `content/profile.md` |
| Đoạn giới thiệu dài ở mục About | phần bên dưới dòng `---` thứ hai trong `content/profile.md` |
| Ảnh chân dung | thay file `content/profile.webp` (giữ nguyên tên) |
| Kinh nghiệm, học vấn | `content/experience.md` (mỗi vị trí là một mục `### ...`; thêm mục mới bằng cách sao chép một mục) |
| Kỹ năng | `content/skills.md` |
| CV | xóa CV cũ, chép file `.pdf` mới vào `public/cv/`. Nút **Download CV** tự hiện khi có file (chưa có CV thì nút tự ẩn) |

Trường trong `profile.md`: `name`, `title`, `intro` (câu ở đầu trang), `photo`, `email`, `phone`, `linkedin`, `uiLanguage` (`en` hoặc `vi` — ngôn ngữ của nút/tiêu đề mục như "Projects", "View details").

## 3. Sửa một game — ví dụ Grill Stack

Mở `content/projects/grill-stack/index.md`. Phần giữa hai dòng `---` là thông tin ngắn, phần dưới là bài viết Markdown.

| Trường | Ý nghĩa | Bắt buộc? |
|---|---|---|
| `title` | tên hiển thị (đổi thoải mái, **đường dẫn không đổi** vì lấy từ tên thư mục) | có |
| `summary` | mô tả ngắn ở trang chủ | nên có |
| `role` | vai trò, hiện thành nhãn xanh | không |
| `tag` | nhãn nhỏ phía trên tên (ví dụ `Bonus projects`) | không |
| `cover` | tên file ảnh đại diện (thường `cover.webp`) | có |
| `order` | số thứ tự: số nhỏ hiện trước (10, 20, 30…) | có |
| `featured` | `true` = hiện lớn ở đầu mục Projects; bỏ dòng này = hiện thẻ nhỏ ở "More projects" | không |
| `links` | danh sách nút liên kết (`label` + `url`), ví dụ Google Play | không |
| `video` | link YouTube hoặc file .mp4 | không |

Trường nào bỏ trống/xóa đi thì phần đó **tự ẩn**, không để lại khoảng trống.

**Sửa "Vai trò của tôi":** trong cùng file, tìm mục `## My role` rồi sửa các gạch đầu dòng như sửa văn bản (in đậm bằng `**chữ**`).

**Thay screenshot:** chép đè ảnh mới lên ảnh cũ **cùng tên** (ví dụ `content/projects/grill-stack/images/01.webp` hoặc `cover.webp`) — trang chủ và trang chi tiết cùng cập nhật. Muốn thêm ảnh: thả `05.webp` vào `images/`; ảnh nào bài viết không nhắc tới sẽ tự hiện trong phần ảnh của game. Trang chủ hiện ảnh đại diện + 2 ảnh đầu (theo tên file 01, 02…). Ảnh nên là `.webp`, `.png` hoặc `.jpg`, rộng khoảng 600–1200 px.

**Thêm game mới:**
1. Trong VS Code, chuột phải thư mục `content/projects/grill-stack` → Copy → Paste, đổi tên thành `ten-game-moi` (chữ thường, không dấu, nối bằng dấu `-`; đây là đường dẫn trang, đặt xong nên giữ nguyên).
2. Sửa `index.md` của thư mục mới (`title`, `summary`, `role`, `order`, `links`, nội dung bên dưới; xóa `featured: true` nếu muốn thẻ nhỏ).
3. Thay `cover.webp`, xóa ảnh cũ trong `images/` rồi thả ảnh mới.
4. Lưu — website tự nhận game mới, không cần đăng ký ở đâu khác.

## 4. Nhờ Claude web chỉnh tiếp

- **Đổi nội dung:** gửi đúng file đang sửa (ví dụ `content/projects/grill-stack/index.md`, hoặc `experience.md` / `skills.md` / `profile.md`).
- **Đổi giao diện:** gửi `src/style.css`; nếu muốn đổi cấu trúc/bố cục (thêm khối, đổi thứ tự thành phần) gửi thêm `scripts/build.mjs`. Nên kèm một ảnh chụp chỗ cần sửa và nói rõ là trang chủ hay trang game.

Câu lệnh mẫu:

> Đây là file `content/projects/grill-stack/index.md` của portfolio mình. Hãy [việc cần làm]. Giữ nguyên phần giữa hai dòng `---` và tên các trường, không thêm file khác. **Chỉ trả lại đúng file này, đầy đủ, trong một khối code duy nhất**, để mình chép đè lên file cũ.

Với giao diện, thay đoạn đầu bằng: "Đây là `src/style.css` … Hãy [việc cần làm]. Chỉ trả lại đúng file `src/style.css` đầy đủ trong một khối code." Sau khi nhận, chép đè lên file cùng tên trên máy → `npm run dev` xem thử.

## 5. Đăng website lần đầu lên Firebase Hosting

1. Vào https://console.firebase.google.com bằng tài khoản Google → **Add project**. Đặt tên rồi bấm biểu tượng bút ở *Project ID* để chọn ID, ví dụ `bechann-portfolio`. ID này quyết định địa chỉ **`bechann-portfolio.web.app`**; nếu báo đã có người dùng thì chọn ID khác.
2. Vào **Build → Hosting → Get started** nếu Console đề nghị kích hoạt (có thể bỏ qua các bước cài đặt nó hiển thị, đã có sẵn `firebase.json`).
3. Trong Terminal của VS Code: `npm install -g firebase-tools` rồi `firebase login` (trình duyệt mở ra để bạn đăng nhập).
4. Mở `.firebaserc`, thay `ten-site` bằng đúng *Project ID* ở bước 1.
5. Chạy `npm run deploy`. Lệnh tự dựng lại website rồi đăng lên; cuối cùng in ra *Hosting URL* (`https://<project-id>.web.app`).

## 6. Các lần cập nhật sau

1. Sửa file → `npm run dev` → xem thử.
2. Hài lòng thì chạy `npm run deploy`. Địa chỉ giữ nguyên.

## Lưu ý

- Nội dung giữ nguyên câu chữ của bản PDF gốc, kể cả vài lỗi chính tả: `Mutilmedia` (experience.md), `Effficiency` (skills.md), `overhaulng` (farm-rescue/index.md), `Captone` (capstone-project/index.md, `title`). Bạn tự quyết định có sửa không.
- Ảnh Captone đã được cắt bỏ phần tên/mã số sinh viên của các bạn cùng nhóm.
- Nếu lệnh báo lỗi, chạy lại `npm install`. Nếu thiếu ảnh/cover, Terminal sẽ in dòng cảnh báo `⚠`.
