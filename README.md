# EBG-Lab website

Website của Phòng thí nghiệm Hóa sinh Địa môi trường (EBG-Lab), Đại học Hiroshima.
Xây dựng bằng [Hugo](https://gohugo.io); ba ngôn ngữ EN / JA / VI; tự động dịch bằng Claude.

## Cập nhật nội dung (chỉ cần viết tiếng Anh)

| Muốn thay đổi | Sửa tệp |
|---|---|
| Tin tức mới | tạo `content/news/YYYY-MM-DD-ten-ngan.en.md` |
| Thành viên | `data/members.yaml` (chỉ điền `en:`) |
| Công bố | `data/publications.yaml` (thêm lên đầu) |
| Đề tài | `data/grants.yaml` |
| Thiết bị | `data/equipment.yaml` |
| Trang Nghiên cứu / Tuyển sinh | `content/research.en.md`, `content/join.en.md` |
| Ảnh | đặt vào `static/img/` |

Mẫu một tin tức:

```markdown
---
title: "Field sampling in Kure"
date: 2026-07-24
---
Nội dung bằng tiếng Anh. Có thể thêm ảnh: ![](/img/kure.jpg)
```

Sau khi commit lên nhánh `main`, GitHub Action `Translate and deploy` sẽ:
1. dịch các tệp tiếng Anh mới hoặc đã thay đổi sang tiếng Nhật và tiếng Việt (`scripts/translate.py`),
2. commit bản dịch,
3. build và đăng website lên GitHub Pages.

Muốn sửa tay một bản dịch và không cho máy ghi đè: thêm `translation_locked: true` vào front matter của tệp `.ja.md` / `.vi.md` đó.

Có thể sửa trực tiếp trên github.com (nút bút chì) hoặc dùng giao diện biểu mẫu tại `/admin/` (Decap CMS, xem `static/admin/config.yml`).

## Cài đặt lần đầu

1. Tạo repository trên GitHub và đẩy thư mục này lên nhánh `main`.
2. Settings → Pages → Source: **GitHub Actions**.
3. Settings → Secrets and variables → Actions → New secret: `ANTHROPIC_API_KEY` (khóa API từ console.anthropic.com). Không có khóa thì website vẫn build, chỉ bỏ qua bước dịch.
4. (Tùy chọn) Tên miền riêng: Settings → Pages → Custom domain.

## Chạy thử trên máy

```bash
hugo server          # mở http://localhost:1313
```
