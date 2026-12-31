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
/q-stack:setup
```

Lệnh này hỏi bạn quản lý công việc ở đâu (GitHub, GitLab hay file trong máy), và đề nghị tạo một skill biết chạy app thật của bạn. **Nên đồng ý**, vì bước 5 dựa vào nó, và đó là cách bắt lỗi "test qua mà app vẫn hỏng".

## Dùng hằng ngày

Có bảy bước, mỗi bước một lệnh. Bước 1 đến 3 là của Matt. Từ bước 5 trở đi phần lớn là của Lauren.

| | Gõ | Làm gì | Của ai |
|---|---|---|---|
| 1 | `/q-stack:grill <ý tưởng>` | Hỏi bạn tới khi rõ. **Bạn chốt** | Matt |
| 2 | `/q-stack:spec` | Viết lại những gì đã chốt | Matt |
| 3 | `/q-stack:tickets` | Chia thành việc nhỏ, có thứ tự. **Bạn duyệt** | Matt |
| 4 | `/q-stack:build <việc>` | Phác thiết kế, viết test, viết code. Nếu là lỗi thì tái hiện lỗi trước | Cả hai |
| 5 | `/q-stack:prove` | Chạy app thật. Test xanh chưa tính là xong | Lauren |
| 6 | `/q-stack:review` | Soát theo tiêu chuẩn và yêu cầu (Matt), rồi cố phá (Lauren) | Cả hai |
| 7 | `/q-stack:open-pr` | Tìm chỗ khác có thể hỏng theo, mở pull request. **Bạn gộp** | Cả hai |

### Biết mình đang ở đâu

Cuối mỗi bước luôn có hai dòng này:

> **Q-Stack** ✓ grill · ✓ spec · ✓ tickets · ▶ build 2/5 · prove · review · open-pr<br>
> **Next:** `/q-stack:build 02`

`✓` là đã xong, `▶` là bước kế tiếp, `–` là bước được bỏ qua. Dòng `Next` là lệnh cần gõ tiếp. Khi quay lại sau vài ngày hoặc mở phiên mới, gõ `/q-stack:where`: nó xem nhánh, việc và pull request rồi báo bạn đang ở đâu.

### Không phải lúc nào cũng đi đủ bảy bước

| Việc | Đi các bước |
|---|---|
| **Nhỏ:** một hai file, cách làm đã rõ | build → prove → open-pr |
| **Vừa:** xong trong một phiên | grill → build → prove → review → open-pr |
| **Lớn:** cần nhiều phiên | Đủ bảy bước, mỗi việc nhỏ một lần build và prove |

Việc nhỏ mà đụng tới tiền, đăng nhập hoặc dữ liệu đã lưu thì thêm `review`.

### Muốn nó tự đi

```
/q-stack:flow Đơn hàng có thêm ghi chú, tối đa 200 ký tự.
```

Lệnh này tự xem việc nhỏ hay lớn, tự đi các bước cần thiết, và chỉ dừng chờ bạn ở ba chỗ in đậm trong bảng trên. Nó báo vị trí khi dừng, còn giữa chừng thì không chắc. Muốn thấy rõ từng bước, hãy gõ từng lệnh.

## Lệnh lẻ hay dùng

| Khi nào | Gõ |
|---|---|
| Không biết đang ở đâu, hoặc không biết dùng gì | `/q-stack:where` |
| Muốn hiểu một phần code | `/q-stack:explain` |
| Không hiểu câu trả lời vừa rồi | `/q-stack:wait-what` |
| Soát một nhánh có sẵn | `/q-stack:review` |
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
