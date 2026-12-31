# Dùng Q-Stack cho dự án của bạn

Q-Stack là một quy trình cho Claude Code, đi từ yêu cầu tới pull request. Nó được ghép từ [bộ skill của Matt Pocock](https://github.com/mattpocock/skills) và [pstack của Lauren Tan](https://github.com/cursor/plugins/tree/main/pstack). Phần lớn chữ được chép nguyên văn. [Nguồn của từng skill](docs/attribution.md).

Matt mạnh trước khi viết code: hỏi cho rõ, chia việc. Lauren mạnh sau khi viết code: chạy app thật, cố phá. Quy trình lấy nửa đầu của Matt và nửa sau của Lauren.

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

Lệnh này hỏi bạn quản lý công việc ở đâu (GitHub, GitLab hay file trong máy), và đề nghị tạo một skill biết chạy app thật của bạn. **Nên đồng ý**, vì bước 4 dựa vào nó, và đó là cách bắt lỗi "test qua mà app vẫn hỏng".

## Dùng hằng ngày

Chỉ cần nhớ một lệnh:

```
/q-stack:flow Đơn hàng có thêm ghi chú, tối đa 200 ký tự.
```

Agent tự xem việc nhỏ hay lớn, tự đi các bước cần thiết, và **dừng chờ bạn ở ba chỗ**.

| Bước | Làm gì | Nhỏ | Vừa | Lớn |
|---|---|---|---|---|
| 1. Hiểu | Hỏi bạn tới khi rõ. **Bạn chốt** | | ✓ | ✓ |
| 2. Chia việc | Viết yêu cầu, chia thành việc nhỏ. **Bạn duyệt** | | | ✓ |
| 3. Làm | Phác thiết kế, viết test trước. Nếu là lỗi thì tái hiện lỗi trước | ✓ | ✓ | ✓ |
| 4. Chứng minh | Chạy app thật. Test xanh chưa tính là xong | ✓ | ✓ | ✓ |
| 5. Soát | Đọc lại theo tiêu chuẩn, theo yêu cầu, và cố phá | nếu rủi ro | ✓ | ✓ |
| 6. Giao | Tìm chỗ khác có thể hỏng theo, mở pull request. **Bạn gộp** | ✓ | ✓ | ✓ |

- **Nhỏ:** một hai file, cách làm đã rõ. **Vừa:** xong trong một phiên. **Lớn:** cần nhiều phiên.
- **Rủi ro:** thay đổi tiền, đăng nhập, hoặc dữ liệu đã lưu.

## Lệnh lẻ hay dùng

| Khi nào | Gõ |
|---|---|
| Không biết dùng gì | `/q-stack:ask-q-stack` |
| Muốn hiểu một phần code | `/q-stack:explain` |
| Không hiểu câu trả lời vừa rồi | `/q-stack:wait-what` |
| Soát một nhánh có sẵn | `/q-stack:deep-review` |
| Ý tưởng chưa thành dự án | `/q-stack:grill-me` |
| Phiên vừa rồi có trục trặc | `/q-stack:retro` |
| Cùng một lỗi lặp lại | `/q-stack:correct` |

## Nên biết

- Quy trình tốn hơn hỏi Claude bình thường. Số đo nằm trong [README](README.md#does-it-work).
- Agent tạo nhánh riêng và tự commit vào đó. Nó không tự gộp vào nhánh chính.
- Đây là bản chép ngày 31/12/2026, không tự cập nhật theo hai bộ gốc.

## Cập nhật hoặc gỡ

```bash
claude plugin marketplace update q-stack && claude plugin update q-stack@q-stack
```

```bash
claude plugin uninstall q-stack@q-stack
```
