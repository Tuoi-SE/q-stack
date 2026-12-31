# Dùng Q-Stack cho dự án của bạn

Q-Stack gồm 6 lệnh cho Claude Code và một script tên `qcheck`. Mục đích chính: **không để agent báo "xong" khi app vẫn lỗi.**

**Chưa có số liệu nào cho thấy Q-Stack tốt hơn khi không dùng.** Đây là bản đầu tiên, mới thử trên một API mẫu.

## Thử nhanh một lệnh, không cần cài đặt dự án

```bash
npx skills@latest add Tuoi-SE/q-stack --skill break-it
```

Mở dự án rồi gõ `/break-it`. Nó cài lỗi giả vào một **bản sao tạm**, chạy test của bạn với từng lỗi, rồi cho bạn thấy lỗi nào lọt qua. Dự án thật không bị đụng tới.

Đây là lối tắt, không phải khả năng mới: hỏi thẳng Claude "test này có đáng tin không?" cũng cho kết luận tương tự trên API mẫu.

Phần còn lại của trang này nói về cả bộ.

## Cần có

- macOS hoặc Linux
- Dự án dùng Git
- Node.js 20 trở lên để chạy script (mới thử trên bản 24)
- Một database dành riêng cho test (trong Docker hoặc trên máy của bạn). Không dùng database thật.

## Cài

Chạy lần lượt hai lệnh này trong Terminal:

```bash
claude plugin marketplace add Tuoi-SE/q-stack
```

```bash
claude plugin install q-stack@q-stack
```

Sau đó mở phiên Claude Code mới trong thư mục dự án của bạn.

## Dùng hằng ngày

| Khi nào | Gõ |
|---|---|
| Muốn biết test có bắt được lỗi không | `/q-stack:break-it` |
| Lần đầu trong dự án | `/q-stack:q-init` |
| Thêm tính năng, hoặc yêu cầu chưa rõ | `/q-stack:q-plan` rồi mô tả điều bạn muốn |
| Làm một việc nhỏ, đã rõ | `/q-stack:q-build` rồi mô tả |
| Có lỗi | `/q-stack:q-debug` rồi mô tả lỗi |
| Trước khi đưa vào nhánh chính | `/q-stack:q-review` |

Trừ `q-init`, Claude cũng có thể tự chọn lệnh phù hợp khi bạn nói bình thường.

**Một tính năng thường đi như sau:** `q-plan` → bạn đọc kế hoạch và trả lời "ok" → `q-build` → `q-review`.

## Đọc kết quả

| Bạn thấy | Nghĩa là |
|---|---|
| `VERIFIED` | Mọi kiểm tra tự động đã qua trên đúng code hiện tại, và test mới đã được thử là biết báo lỗi |
| `NOT VERIFIED` hoặc `CHƯA KIỂM CHỨNG` | Chưa xong. Lý do nằm ngay bên dưới |
| `NEEDS_HUMAN` | Máy không kiểm tra được, bạn phải tự xem |
| `WARNING` | Vẫn qua, nhưng có điều bạn nên đọc |

Tự kiểm tra bất cứ lúc nào:

```bash
node .qstack/qcheck.mjs
```

## Q-Stack thêm gì vào dự án

- `.qstack/checks.json`: danh sách lệnh kiểm tra. Bạn sửa được, nên đưa vào Git.
- `.qstack/qcheck.mjs`: script kiểm tra, nên đưa vào Git.
- `.qstack/plan.md`: kế hoạch gần nhất.
- Có thể thêm một test gọi API thật.

Q-Stack không tự commit và không tự đẩy code lên mạng.

## Điều nó không làm được

- **`VERIFIED` không có nghĩa là hết lỗi.** Nó chỉ chắc với những gì test có kiểm tra.
- Mỗi phiên, script chỉ bắt buộc **một** lần chứng minh test biết báo lỗi, dù có nhiều test mới. Skill yêu cầu agent làm cho từng test, nhưng script chưa ép được.
- Script chống nhầm lẫn, không chống được agent cố tình gian lận. Vì vậy hãy đọc các dòng `WARNING`.
- Nếu máy ngủ giữa lúc kiểm tra, kết quả có thể báo hết giờ. Chạy lại là được.
- Hook chỉ nhắc tối đa 2 lần mỗi tin nhắn, rồi để agent dừng và báo cho bạn.

## Dùng chung với các skill khác

Nếu bạn cũng cài skill của Matt Pocock, các skill `tdd`, `diagnosing-bugs` và `code-review` trùng việc với Q-Stack. Khi bạn nói bình thường, Claude có thể chọn bộ kia. Muốn chắc chắn dùng Q-Stack thì gõ rõ lệnh `/q-stack:...`.

## Cập nhật hoặc gỡ

Cập nhật Q-Stack, rồi chạy lại `/q-stack:q-init` để cập nhật script trong dự án:

```bash
claude plugin marketplace update q-stack && claude plugin update q-stack@q-stack
```

Để gỡ:

```bash
claude plugin uninstall q-stack@q-stack
```

Sau đó xoá thư mục `.qstack/` trong dự án nếu không cần nữa.
