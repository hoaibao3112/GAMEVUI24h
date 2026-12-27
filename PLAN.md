# Quán Cờ Vỉa Hè — Kế hoạch triển khai

## 1. Vai trò và quy tắc

- Mỗi lần chỉ làm **một phase**. Xong thì dừng, báo cáo và chờ duyệt.
- Trước khi code một phase: liệt kê file sẽ tạo hoặc sửa và các quyết định cần chốt.
- TypeScript `strict`. Không dùng `any`, `@ts-ignore`, hay ép kiểu để che lỗi.
- Kiểm tra version đã cài và đọc type/tài liệu của đúng version đó trước khi gọi API (đặc biệt Colyseus 0.18: không viết theo API bản cũ).
- Ghim exact version trong `package.json`, commit `pnpm-lock.yaml`.
- Không thêm thư viện ngoài danh sách nếu chưa hỏi.
- Không để `TODO`, mock hay hàm rỗng rồi báo là xong.
- Mỗi phase kết thúc phải chạy được `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`.

## 2. Sản phẩm

Game web 3D online trong một quán cờ vỉa hè Việt Nam. Người chơi đi lại ở **góc nhìn thứ nhất** (bắt buộc), thấy người khác đối diện, ngồi ghế và đánh cờ vua thật. Giao diện tiếng Việt, ưu tiên desktop trước (tới Phase 11 mới mở rộng map mới và mobile).

## 3. Tech Stack

- `pnpm` workspaces + Turborepo
- `apps/web`: Next.js App Router (React 19), Tailwind CSS v4, Zustand
- 3D: React Three Fiber v9, `@react-three/drei`, `@react-three/rapier`
- `apps/game`: Colyseus 0.18 (`schema()` builder, không decorator)
- `packages/shared`: tên message, payload (Zod), hằng số
- Luật cờ: `chess.js`
- Test: Vitest
- Phase 4+: `apps/api` NestJS, Prisma, PostgreSQL

## 4. Kiến trúc

- **Server quyết định mọi thứ.** Client chỉ gửi ý định.
- Client gửi vị trí và hướng nhìn tối đa 15 lần/giây. Server kiểm tra tốc độ và biên map; sai thì gửi vị trí đúng về. (Va chạm tường ở bản đầu chỉ xử lý phía client.)
- Ghế, lượt đi, luật cờ, đồng hồ, kết quả: chỉ server được đổi.
- Server giữ một instance `Chess` cho mỗi bàn suốt ván, không dựng lại từ FEN.
- Mọi payload từ client phải được validate lúc runtime.
- Tối đa 40 người mỗi room.
- **Client:**
  - Trang thường là Server Component. `<Canvas>` là Client Component, nạp bằng `dynamic(..., { ssr: false })` từ trong một Client Component.
  - Không đưa vị trí theo frame vào React state hay Zustand. Dùng `ref` trong `useFrame`.
  - Người chơi khác được nội suy giữa các lần cập nhật.
- **Cấu trúc:** tách `domain` (hàm thuần, có test), `room` (Colyseus, chỉ điều phối) và `scene`/`ui` (React).

---

## Giai đoạn 1 (Phase 0 – Phase 5)

### Phase 0: Khung dự án *(Hoàn thành)*
Monorepo, tsconfig chung, lint, `.env.example`, `README.md`.
**Xong khi:** `pnpm dev` chạy web và game; nhập nickname vào được room.

### Phase 1: Đi lại *(Nâng cấp cảnh 3D & UI theo bộ Stitch)*
Map phố cổ buổi chiều tà (`1._m_n_h_nh_b_t_u`, `2._s_nh_qu_n_c_lobby_hud`, `7._v_a_h_ph_c`, `10._b_n_khu_v_c_popup`), chọn 4 nhân vật khởi đầu (`Thanh niên`, `Cô gái`, `Lão sư`, `Chủ quán`), `PointerLockControls`, WASD, Rapier character controller, đồng bộ vị trí & nhân vật, tên trên đầu, popup Bản đồ khu vực.
**Xong khi:** 2 tab thấy nhau di chuyển mượt với đúng nhân vật; không đi xuyên tường/bàn; vị trí teleport bị server từ chối.

### Phase 2: Tương tác
Raycast từ tâm màn hình (khoảng 2 m), prompt `"Nhấn E để ngồi"` (`7._v_a_h_ph_c`), ngồi và đứng dậy. Dùng union `Interactable` chung cho mọi vật tương tác.
**Xong khi:** hai người giành một ghế thì chỉ một người được; thoát game thì ghế được trả.

### Phase 3: Đánh cờ
Thách đấu (`3._th_ch_u_popup`), chọn 3/5/10 phút, nhận hoặc từ chối, đi quân (`4._tr_n_u_c_vua`), phong cấp, chiếu hết, hòa, xin hòa, đầu hàng, người xem, phím đổi sang nhìn bàn từ trên (`5._nh_n_b_n_c_g_c_nh_n_tr_n_xu_ng`).
**Reconnect:** giữ ghế 60 giây, đồng hồ vẫn chạy; quá hạn thì xử thua.
**Xong khi:** chơi trọn ván trên 2 tab; test phủ nước sai luật, sai lượt, hết giờ, mất kết nối.

### Phase 4: Tài khoản
NestJS cấp JWT, Colyseus xác thực trong `onAuth`. Game server gửi kết quả cho API bằng secret nội bộ. ELO và lịch sử ván.
**Xong khi:** gửi trùng một `matchId` chỉ lưu và tính ELO một lần.

### Phase 5: Hình ảnh
Quán cờ chi tiết (`2._s_nh_qu_n_c_lobby_hud`, `14._qu_n_c_ph_m_a_chi_u`, `15._s_n_th_ng_ho_ng_h_n`), 8 nhân vật `.glb` dùng chung bộ xương theo [screen.jpeg](file:///d:/GAME3D/screen.jpeg), animation đi, đứng, ngồi.
**Xong khi:** đạt khoảng 60 FPS trên laptop phổ thông với 20 người.

---

## Giai đoạn 2 (Phase 6 – Phase 11)

### Phase 6: Kiểm tra và gia cố (bắt buộc làm trước khi deploy)
Rà code hiện có, **báo cáo lỗi trước, chưa sửa**, xếp theo mức nghiêm trọng. Sau khi được duyệt thì sửa và thêm test tái hiện từng lỗi.
Kịch bản phải kiểm tra:
- Client giả gửi nước đi sai lượt, sai luật, payload rác, spam message.
- Hai người cùng giành một ghế hoặc cùng nhận một lời thách đấu.
- Mất mạng giữa ván, F5, mở hai tab cùng một tài khoản.
- Hết giờ đúng lúc nước đi đang tới server.
- API chết lúc ván kết thúc: kết quả không được mất, không được tính ELO hai lần.
- Vào ra room nhiều lần: không rò listener, timer, geometry hay texture.
**Xong khi:** typecheck, lint, test, build đều qua; load test 40 client trong một room, có số liệu CPU, RAM, băng thông.

### Phase 7: Deploy
- Web và API deploy riêng với game server. Game server cần process chạy liên tục (VPS hoặc Colyseus Cloud), không dùng serverless.
- HTTPS/WSS, CORS và kiểm tra origin, secret qua biến môi trường.
- CI chạy đủ 4 lệnh, log có cấu trúc, theo dõi lỗi, backup database.
- Deploy không được cắt ngang ván đang đánh.
**Xong khi:** 2 máy ở 2 mạng khác nhau chơi trọn một ván trên bản online.

### Phase 8: Xã hội
Chat trong quán (`2._s_nh_qu_n_c_lobby_hud`), emote, kết bạn, mời vào bàn.
Bắt buộc có: giới hạn tần suất, chặn người chơi, báo cáo.
**Xong khi:** người bị chặn không chat và không thách đấu được mình.

### Phase 9: Cờ thế và xu
- Giao diện tham chiếu `6._c_th_v_a_h` & `16._nh_s_ph`.
- Dữ liệu từ Lichess puzzle database (CC0). Lưu ý: nước đầu trong `Moves` là của đối thủ, áp dụng vào FEN rồi mới đến lượt người giải.
- Đáp án chỉ nằm ở server.
- Xu ghi bằng bảng giao dịch, cộng trong transaction, có khóa chống cộng trùng.
**Xong khi:** giải lại hoặc gửi trùng request không được thêm xu.

### Phase 10: Trang phục
Mua mũ, áo, bộ quân bằng xu. Chỉ thay đổi ngoại hình. Chưa làm thanh toán tiền thật.
**Xong khi:** người khác thấy đúng trang phục; không mua được khi thiếu xu.

### Phase 11: Map mới và mobile
Một map công viên bờ hồ (`8._c_ng_vi_n_b_h`, `9._ng_i_gh_b_h`, popup chuyển khu vực `10._b_n_khu_v_c_popup`; có thể mở rộng thêm `11._ch_m`, `12._s_n_nh_l_h_i`, `13._b_n_s_ng_mi_n_t_y`), sau đó điều khiển cảm ứng (joystick, vuốt để xoay).
**Xong khi:** đổi room không mất phiên đăng nhập; chơi trọn ván trên điện thoại.

---

## Báo cáo sau mỗi phase

1. File đã tạo và sửa.
2. Cách tự kiểm tra bằng tay.
3. Kết quả typecheck, lint, test, build.
4. Phần chưa làm, giả định và rủi ro.
