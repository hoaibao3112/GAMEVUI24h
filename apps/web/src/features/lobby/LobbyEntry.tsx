"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  NICKNAME_MAX_LENGTH,
  NICKNAME_MIN_LENGTH,
  parseJoinCafeOptions,
} from "@quan-co/shared";
import {
  checkGameServerHealth,
  extractCafeState,
  joinCafeRoom,
  type CafeClientRoom,
} from "@/lib/colyseusClient";
import { useSessionStore } from "@/stores/useSessionStore";

const DEFAULT_NICKNAME = "Minh Khôi";

function formatErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    if (
      error.message.includes("Failed to fetch") ||
      error.message.includes("NetworkError") ||
      error.message.includes("ECONNREFUSED")
    ) {
      return "Không kết nối được tới máy chủ game. Hãy kiểm tra apps/game đang chạy.";
    }
    return error.message;
  }
  return "Không thể kết nối vào phòng lúc này. Vui lòng thử lại.";
}

export function LobbyEntry() {
  const [nicknameInput, setNicknameInput] = useState(DEFAULT_NICKNAME);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const roomRef = useRef<CafeClientRoom | null>(null);
  const intentionalLeaveRef = useRef(false);

  const status = useSessionStore((state) => state.status);
  const connectedNickname = useSessionStore((state) => state.nickname);
  const roomId = useSessionStore((state) => state.roomId);
  const sessionId = useSessionStore((state) => state.sessionId);
  const maxClients = useSessionStore((state) => state.maxClients);
  const players = useSessionStore((state) => state.players);
  const errorMessage = useSessionStore((state) => state.errorMessage);
  const serverHealth = useSessionStore((state) => state.serverHealth);

  useEffect(() => {
    const controller = new AbortController();

    async function verifyHealth() {
      useSessionStore.getState().setServerHealth("checking");
      try {
        await checkGameServerHealth(controller.signal);
        if (!controller.signal.aborted) {
          useSessionStore.getState().setServerHealth("online");
        }
      } catch {
        if (!controller.signal.aborted) {
          useSessionStore.getState().setServerHealth("offline");
        }
      }
    }

    void verifyHealth();

    return () => {
      controller.abort();
      if (roomRef.current) {
        intentionalLeaveRef.current = true;
        void roomRef.current.leave(true);
        roomRef.current = null;
      }
    };
  }, []);

  async function handleJoinSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const currentStatus = useSessionStore.getState().status;
    if (currentStatus === "connecting" || currentStatus === "connected") {
      return;
    }

    const parsed = parseJoinCafeOptions({ nickname: nicknameInput });
    if (!parsed.ok) {
      setFieldError(parsed.error);
      return;
    }

    setFieldError(null);
    useSessionStore.getState().setConnecting(parsed.data.nickname);

    if (roomRef.current) {
      intentionalLeaveRef.current = true;
      await roomRef.current.leave(true);
      roomRef.current = null;
    }

    intentionalLeaveRef.current = false;

    try {
      const room = await joinCafeRoom(parsed.data.nickname);
      roomRef.current = room;

      const syncFromRoomState = (nextState: unknown): void => {
        const snapshot = extractCafeState(nextState);
        const selfPlayer = snapshot.players.find(
          (player) => player.sessionId === room.sessionId,
        );
        useSessionStore.getState().setConnected({
          roomId: room.roomId,
          sessionId: room.sessionId,
          nickname: selfPlayer?.nickname ?? parsed.data.nickname,
          maxClients: snapshot.maxClients,
          players: snapshot.players,
        });
      };

      room.onStateChange((nextState) => {
        syncFromRoomState(nextState);
      });

      room.onError((_code, message) => {
        useSessionStore
          .getState()
          .setError(message ?? "Kết nối tới phòng gặp sự cố.");
      });

      room.onLeave(() => {
        const wasIntentional = intentionalLeaveRef.current;
        intentionalLeaveRef.current = false;
        roomRef.current = null;

        if (wasIntentional) {
          useSessionStore.getState().reset();
          return;
        }

        useSessionStore.getState().setError("Đã mất kết nối khỏi phòng quán cờ.");
      });

      syncFromRoomState(room.state);
    } catch (error: unknown) {
      useSessionStore.getState().setServerHealth("offline");
      useSessionStore.getState().setError(formatErrorMessage(error));
    }
  }

  async function handleLeaveRoom(): Promise<void> {
    const activeRoom = roomRef.current;
    if (!activeRoom) {
      useSessionStore.getState().reset();
      return;
    }

    intentionalLeaveRef.current = true;
    roomRef.current = null;
    await activeRoom.leave(true);
    useSessionStore.getState().reset();
  }

  const isConnecting = status === "connecting";
  const isConnected = status === "connected";

  return (
    <main className="relative min-h-screen w-full overflow-hidden flex items-center justify-center p-6">
      <Image
        src="/images/cafe-backdrop.png"
        alt="Quán cà phê vỉa hè Việt Nam buổi chiều tà"
        fill
        priority
        className="object-cover"
      />
      <div className="absolute inset-0 bg-dark-brown/50" />

      <div className="absolute top-6 right-6 z-10 flex items-center gap-3">
        {isConnected ? (
          <span
            role="status"
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-leaf-green text-on-leaf-green border-2 border-dark-brown font-label text-xs font-bold tabular-nums"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-tertiary-95" />
            <span>
              {players.length}/{maxClients} người trong quán
            </span>
          </span>
        ) : (
          <span
            role="status"
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border-2 border-dark-brown font-label text-xs font-bold ${
              serverHealth === "online"
                ? "bg-leaf-green text-on-leaf-green"
                : serverHealth === "offline"
                  ? "bg-brick-red text-on-brick-red"
                  : "bg-cream text-on-cream"
            }`}
          >
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                serverHealth === "online"
                  ? "bg-tertiary-95"
                  : serverHealth === "offline"
                    ? "bg-secondary-95"
                    : "bg-warm-yellow"
              }`}
            />
            <span>
              {serverHealth === "online"
                ? "Máy chủ sẵn sàng"
                : serverHealth === "offline"
                  ? "Chưa kết nối được máy chủ"
                  : "Đang kiểm tra máy chủ..."}
            </span>
          </span>
        )}
      </div>

      {!isConnected ? (
        <section className="relative z-10 w-full max-w-xl rounded-3xl bg-cream text-on-cream border-2 border-b-4 border-dark-brown p-8 flex flex-col gap-6">
          <header className="flex flex-col items-center text-center gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-90 text-on-warm-yellow border-2 border-dark-brown text-xs font-bold">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="w-4 h-4 fill-none stroke-current"
                strokeWidth="2"
              >
                <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
                <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
                <line x1="6" x2="6" y1="2" y2="4" />
                <line x1="10" x2="10" y1="2" y2="4" />
                <line x1="14" x2="14" y1="2" y2="4" />
              </svg>
              <span>Cờ vua 3D trực tuyến</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-on-cream">
              Quán Cờ Vỉa Hè
            </h1>
            <p className="text-base font-semibold text-on-surface-variant">
              Nhập biệt danh để bước vào sảnh quán cờ và gặp gỡ anh em phố cổ.
            </p>
          </header>

          <form onSubmit={handleJoinSubmit} className="flex flex-col gap-5" noValidate>
            <label className="flex flex-col gap-2 w-full">
              <span className="text-sm font-extrabold text-on-cream">
                Biệt danh của bạn
              </span>
              <input
                id="nickname-input"
                name="nickname"
                type="text"
                value={nicknameInput}
                maxLength={NICKNAME_MAX_LENGTH}
                disabled={isConnecting}
                onChange={(event) => {
                  setNicknameInput(event.target.value);
                  if (fieldError) {
                    setFieldError(null);
                  }
                }}
                placeholder={`Từ ${NICKNAME_MIN_LENGTH} đến ${NICKNAME_MAX_LENGTH} ký tự...`}
                className="w-full rounded-2xl bg-surface-container-low text-on-surface placeholder:text-on-surface-variant border-2 border-dark-brown px-4 py-3 text-base font-semibold focus:outline-none focus:ring-2 focus:ring-warm-yellow disabled:opacity-60"
              />
              <span className="text-xs font-semibold text-on-surface-variant">
                Hỗ trợ tiếng Việt có dấu ({NICKNAME_MIN_LENGTH}–{NICKNAME_MAX_LENGTH} ký tự).
              </span>
            </label>

            {fieldError || errorMessage ? (
              <div
                role="alert"
                className="rounded-xl bg-error-container text-on-error-container border-2 border-dark-brown px-4 py-3 text-sm font-bold"
              >
                {fieldError ?? errorMessage}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isConnecting}
              className="w-full rounded-2xl bg-warm-yellow text-on-warm-yellow border-2 border-b-4 border-dark-brown px-6 py-3.5 text-lg font-extrabold hover:bg-primary-90 active:translate-y-0.5 active:border-b-2 transition-transform duration-100 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {isConnecting ? "Đang vào quán..." : "Vào quán"}
            </button>
          </form>
        </section>
      ) : (
        <section className="relative z-10 w-full max-w-2xl rounded-3xl bg-cream/95 text-on-cream border-2 border-b-4 border-dark-brown p-8 flex flex-col gap-6">
          <header className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-outline-variant pb-4">
            <div className="flex flex-col gap-1">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold text-tertiary-30">
                <span className="w-2.5 h-2.5 rounded-full bg-leaf-green border border-dark-brown" />
                <span>Đã kết nối vào sảnh quán cờ</span>
              </div>
              <h1 className="font-display text-3xl font-extrabold text-on-cream">
                Xin chào, {connectedNickname}
              </h1>
              <p className="text-xs font-mono font-semibold text-on-surface-variant tabular-nums">
                Phòng: {roomId} • Phiên: {sessionId}
              </p>
            </div>

            <button
              type="button"
              onClick={handleLeaveRoom}
              className="rounded-xl bg-brick-red text-on-brick-red border-2 border-b-4 border-dark-brown px-4 py-2 text-sm font-extrabold hover:opacity-95 active:translate-y-0.5 active:border-b-2 transition-transform duration-100 cursor-pointer"
            >
              Rời quán
            </button>
          </header>

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-on-cream">
                Khách đang có mặt trong quán
              </h2>
              <span className="font-mono text-sm font-bold text-secondary-30 tabular-nums">
                {players.length}/{maxClients}
              </span>
            </div>

            <ul className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-1">
              {players.map((player) => {
                const isSelf = player.sessionId === sessionId;
                return (
                  <li
                    key={player.sessionId}
                    className={`flex items-center justify-between rounded-2xl border-2 border-dark-brown px-4 py-3 ${
                      isSelf ? "bg-primary-90" : "bg-surface-container-low"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 rounded-xl bg-warm-yellow text-on-warm-yellow border-2 border-dark-brown flex items-center justify-center font-display font-extrabold text-sm shrink-0">
                        {player.nickname.slice(0, 1).toUpperCase()}
                      </span>
                      <div className="flex flex-col min-w-0">
                        <span className="font-bold text-sm text-on-cream truncate">
                          {player.nickname}{" "}
                          {isSelf ? (
                            <span className="text-secondary-30">(Bạn)</span>
                          ) : null}
                        </span>
                        <span className="font-mono text-xs text-on-surface-variant truncate">
                          {player.sessionId}
                        </span>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-leaf-green text-on-leaf-green border border-dark-brown text-xs font-bold shrink-0">
                      <span className="w-2 h-2 rounded-full bg-tertiary-95" />
                      <span>Trực tuyến</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <footer className="rounded-2xl bg-surface-container-high border-2 border-outline-variant px-4 py-3 text-xs font-semibold text-on-surface-variant">
            Phase 0 hoàn tất kết nối thời gian thực WebSocket với Colyseus 0.18. Mở thêm tab
            trình duyệt khác để kiểm tra danh sách khách đồng bộ trực tiếp.
          </footer>
        </section>
      )}
    </main>
  );
}
