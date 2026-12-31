# Dùng Q-Stack cho dự án của bạn

Q-Stack gộp hai bộ skill cho Claude Code thành một: [bộ của Matt Pocock](https://github.com/mattpocock/skills) và [pstack của Lauren Tan](https://github.com/cursor/plugins/tree/main/pstack). Phần lớn được chép nguyên văn. Skill nào hai bên cùng có thì ghép làm một. [Nguồn của từng skill](docs/attribution.md).

**Chưa có số liệu nào cho thấy bộ này giúp agent làm đúng hơn.**

## Cài

Nếu bạn đã có bộ của Matt hoặc pstack, hãy tắt bộ đó trước, nếu không mỗi skill sẽ có hai bản:

- Cài dạng plugin: tắt ở nơi bạn đã cài. Nếu cài bằng dòng lệnh, xem tên bằng `claude plugin list` rồi chạy `claude plugin disable <tên>`.
- Cài bằng `npx skills`: skill nằm trong `~/.claude/skills`. Chuyển các thư mục trùng tên ra chỗ khác.

Rồi cài Q-Stack bằng hai lệnh:

```bash
claude plugin marketplace add Tuoi-SE/q-stack
```

```bash
claude plugin install q-stack@q-stack
```

Mở phiên Claude Code mới trong thư mục dự án và chạy một lần:

```
/q-stack:setup-q-stack
```

Lệnh này hỏi bạn quản lý công việc ở đâu (GitHub, GitLab hay file trong máy), và đề nghị tạo một skill biết chạy app thật của bạn. Nên đồng ý, vì đó là cách bắt lỗi "test qua mà app vẫn hỏng".

## Dùng hằng ngày

| Khi nào | Gõ |
|---|---|
| Có ý tưởng nhưng chưa rõ | `/q-stack:grill-with-docs` |
| Viết lại thành bản yêu cầu | `/q-stack:to-spec` |
| Chia thành việc nhỏ | `/q-stack:to-tickets` |
| Làm một việc | `/q-stack:implement` rồi mô tả |
| Có lỗi | Nói bình thường, ví dụ "đặt 10 ly thì báo lỗi 409, tìm nguyên nhân và sửa" |
| Trước khi đưa vào nhánh chính | `/q-stack:deep-review` |
| Muốn hiểu một phần code | `/q-stack:explain` |
| Không hiểu câu trả lời vừa rồi | `/q-stack:wait-what` |
| Giao cả việc cho agent tự lo | `/q-stack:poteto-mode` rồi mô tả |
| Không biết dùng skill nào | `/q-stack:ask-q-stack` |

Việc nhỏ thì dùng thẳng `implement`. `poteto-mode` gọi nhiều agent nên tốn hơn.

## Nên biết

- Nhiều skill chỉ chạy khi bạn gõ lệnh, Claude không tự gọi.
- `implement` tự commit vào nhánh đang mở. Hãy tạo nhánh riêng trước.
- Skill của Lauren vốn viết cho Cursor. Bước nào chỉ Cursor mới có thì được bỏ qua kèm một dòng báo.
- Đây là bản chép ngày 31/12/2026, không tự cập nhật theo hai bộ gốc.

## Cập nhật hoặc gỡ

```bash
claude plugin marketplace update q-stack && claude plugin update q-stack@q-stack
```

```bash
claude plugin uninstall q-stack@q-stack
```
