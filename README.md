# Quán Cờ Vỉa Hè

Game web 3D trực tuyến lấy bối cảnh quán cà phê vỉa hè Việt Nam buổi chiều tà: đi lại ở góc nhìn thứ nhất, ngồi ghế và thi đấu cờ vua chuẩn luật cùng người chơi khác.

## Cấu trúc Monorepo

- `apps/web`: Next.js App Router (React 19, Tailwind CSS v4, Zustand)
- `apps/game`: Colyseus 0.18 server (`schema()` builder, tách `domain` và `room`)
- `packages/shared`: Hằng số, tên message và schema validate runtime dùng chung (`zod`)

## Yêu cầu môi trường

- Node.js `>= 24.0.0`
- `pnpm` (`11.x`)

## Cài đặt & Chạy local (Phase 0)

1. Tạo file môi trường từ mẫu:

```bash
cp .env.example .env
```

2. Cài dependencies:

```bash
pnpm install
```

3. Chạy đồng thời Web (`http://localhost:3000`) và Game Server (`ws://localhost:2567`):

```bash
pnpm dev
```

## Lệnh kiểm tra

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```
