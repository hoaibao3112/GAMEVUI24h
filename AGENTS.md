# Agent Guidelines for Quán Cờ Vỉa Hè

## Project Overview
**Quán Cờ Vỉa Hè** là game web 3D trực tuyến lấy bối cảnh quán cà phê vỉa hè Việt Nam buổi chiều tà. Người chơi đi lại ở góc nhìn thứ nhất, tương tác ngồi ghế và đánh cờ vua chuẩn luật cùng người chơi khác. Giao diện tiếng Việt, ưu tiên desktop trước.

## Tech Stack
- **Monorepo:** `pnpm` workspaces + Turborepo
- **`apps/web`:** Next.js App Router (React 19), Tailwind CSS v4, Zustand, React Three Fiber v9 (`@react-three/drei`, `@react-three/rapier` ở Phase 1+)
- **`apps/game`:** Colyseus 0.18 với `@colyseus/schema` `schema()` builder (không decorator), `chess.js` (Phase 3)
- **`packages/shared`:** Message names, Zod runtime payload schemas, constants dùng chung
- **`apps/api` (Phase 4):** NestJS, Prisma, PostgreSQL
- **Testing:** Vitest

## Folder Structure
- `apps/web`: Next.js frontend (`src/app`, `src/features`, `src/lib`, `src/stores`, `src/scene` ở Phase 1+)
- `apps/game`: Colyseus server (`src/domain` thuần logic có test, `src/room` điều phối Colyseus)
- `packages/shared`: Hằng số, tên message, Zod validators dùng chung

## Strict Rules
1. Làm từng phase một. Kết thúc mỗi phase phải báo cáo và chờ duyệt trước khi sang phase sau.
2. Trước khi code mỗi phase, liệt kê file sẽ tạo/sửa và các quyết định cần chốt.
3. TypeScript `strict`. Không dùng `any`, `@ts-ignore`, hoặc ép kiểu che lỗi.
4. Kiểm tra đúng version đã cài và đọc `.d.ts` / tài liệu của đúng version đó trước khi gọi API (đặc biệt Colyseus 0.18 `schema()` builder).
5. Ghim exact version (không `^`, không `~`) trong `package.json`, commit `pnpm-lock.yaml`.
6. Không thêm thư viện ngoài danh sách stack nếu chưa được duyệt.
7. Không để `TODO`, mock hay hàm rỗng.
8. **Server là nguồn chân lý duy nhất:** client chỉ gửi ý định; mọi payload phải validate lúc runtime bằng Zod; tối đa 40 người/room; mỗi bàn cờ giữ 1 instance `Chess` suốt ván.
9. **Client 3D:** Trang thường là Server Component; `<Canvas>` là Client Component nạp qua `dynamic(..., { ssr: false })` từ một Client Component; không đưa vị trí theo frame vào React state hay Zustand (dùng `ref` trong `useFrame`); nội suy vị trí người chơi khác.
10. Tách lớp rõ ràng: `domain` (hàm thuần, có unit test), `room` (Colyseus, chỉ điều phối), `scene`/`ui` (React).
11. Giao diện bám theo Design System trong `stitch_sidewalk_chess_game_ui (1)/stitch_sidewalk_chess_game_ui/qu_n_c_v_a_h_design_system.md`.

## Verification Commands
Sau mỗi phase, toàn bộ lệnh sau phải chạy thật và đạt:
- `pnpm typecheck`
- `pnpm lint`
- `pnpm test`
- `pnpm build`
