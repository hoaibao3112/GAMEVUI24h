"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  DEFAULT_AVATAR_ID,
  NICKNAME_MAX_LENGTH,
  NICKNAME_MIN_LENGTH,
  parseJoinCafeOptions,
  type AvatarId,
} from "@quan-co/shared";
import {
  checkGameServerHealth,
  extractCafeState,
  joinCafeRoom,
  type CafeClientRoom,
} from "@/lib/colyseusClient";
import { AVATAR_PRESETS, getAvatarPreset } from "@/scene/avatars";
import { hasRosterChanged } from "@/scene/interpolation";
import { SceneViewport } from "@/scene/SceneViewport";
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
  const [selectedAvatar, setSelectedAvatar] = useState<AvatarId>(DEFAULT_AVATAR_ID);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [activeRoom, setActiveRoom] = useState<CafeClientRoom | null>(null);
  const roomRef = useRef<CafeClientRoom | null>(null);
  const intentionalLeaveRef = useRef(false);

  const status = useSessionStore((state) => state.status);
  const connectedNickname = useSessionStore((state) => state.nickname);
  const maxClients = useSessionStore((state) => state.maxClients);
  const onlineCount = useSessionStore((state) => state.onlineCount);
  const players = useSessionStore((state) => state.players);
  const errorMessage = useSessionStore((state) => state.errorMessage);
  const serverHealth = useSessionStore((state) => state.serverHealth);

  useEffect(() => {
    const controller = new AbortController();

    async function verifyHealth() {
      useSessionStore.getState().setServerHealth("checking");
      try {
        const health = await checkGameServerHealth(controller.signal);
        if (!controller.signal.aborted) {
          useSessionStore.getState().setServerHealth("online", health.onlineCount);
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

    const parsed = parseJoinCafeOptions({
      nickname: nicknameInput,
      avatarId: selectedAvatar,
    });
    if (!parsed.ok) {
      setFieldError(parsed.error);
      return;
    }

    setFieldError(null);
    useSessionStore.getState().setConnecting(parsed.data.nickname, parsed.data.avatarId);

    if (roomRef.current) {
      intentionalLeaveRef.current = true;
      await roomRef.current.leave(true);
      roomRef.current = null;
      setActiveRoom(null);
    }

    intentionalLeaveRef.current = false;

    try {
      const room = await joinCafeRoom(parsed.data.nickname, parsed.data.avatarId);
      roomRef.current = room;
      setActiveRoom(room);

      const syncRosterFromState = (nextState: unknown, isInitialSync: boolean): void => {
        const snapshot = extractCafeState(nextState);
        const store = useSessionStore.getState();

        if (!isInitialSync && !hasRosterChanged(store.players, snapshot.players)) {
          return;
        }

        const selfPlayer = snapshot.players.find(
          (player) => player.sessionId === room.sessionId,
        );

        store.setConnected({
          roomId: room.roomId,
          sessionId: room.sessionId,
          nickname: selfPlayer?.nickname ?? parsed.data.nickname,
          avatarId: selfPlayer?.avatarId ?? parsed.data.avatarId,
          maxClients: snapshot.maxClients,
          players: snapshot.players,
        });
      };

      room.onStateChange((nextState) => {
        syncRosterFromState(nextState, false);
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
        setActiveRoom(null);

        if (wasIntentional) {
          useSessionStore.getState().reset();
          return;
        }

        useSessionStore.getState().setError("Đã mất kết nối khỏi phòng quán cờ.");
      });

      syncRosterFromState(room.state, true);
    } catch (error: unknown) {
      setActiveRoom(null);
      useSessionStore.getState().setServerHealth("offline");
      useSessionStore.getState().setError(formatErrorMessage(error));
    }
  }

  async function handleLeaveRoom(): Promise<void> {
    const active = roomRef.current;
    if (!active) {
      setActiveRoom(null);
      useSessionStore.getState().reset();
      return;
    }

    intentionalLeaveRef.current = true;
    roomRef.current = null;
    setActiveRoom(null);
    await active.leave(true);
    useSessionStore.getState().reset();
  }

  const isConnecting = status === "connecting";
  const isConnected = status === "connected";
  const selectedPreset = getAvatarPreset(selectedAvatar);

  if (isConnected && activeRoom) {
    return (
      <SceneViewport
        room={activeRoom}
        nickname={connectedNickname}
        players={players}
        maxClients={maxClients}
        onLeaveRoom={handleLeaveRoom}
      />
    );
  }

  return (
    <main className="relative min-h-screen w-full overflow-hidden flex items-center justify-center p-6">
      <Image
        src="/images/cafe-backdrop.png"
        alt="Quán cà phê vỉa hè Việt Nam buổi chiều tà"
        fill
        priority
        className="object-cover"
      />
      <div className="absolute inset-0 bg-dark-brown/45" />

      <div className="absolute top-6 right-6 z-10 flex items-center gap-3">
        <span
          role="status"
          className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border-2 border-dark-brown font-label text-xs font-bold tabular-nums ${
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
              ? onlineCount > 0
                ? `${onlineCount} người đang chơi`
                : "Máy chủ sẵn sàng"
              : serverHealth === "offline"
                ? "Chưa kết nối được máy chủ"
                : "Đang kiểm tra máy chủ..."}
          </span>
        </span>
      </div>

      <section className="relative z-10 w-full max-w-2xl rounded-3xl bg-cream text-on-cream border-2 border-b-4 border-dark-brown p-7 sm:p-8 flex flex-col gap-6">
        <header className="flex flex-col items-center text-center gap-1.5">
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
            Chọn nhân vật, gọi ly cà phê sữa đá và so tài cùng anh em phố cổ.
          </p>
        </header>

        <form onSubmit={handleJoinSubmit} className="flex flex-col gap-5" noValidate>
          <label className="flex flex-col gap-1.5 w-full">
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
          </label>

          {/* Character Picker matching Stitch UI */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold text-on-cream">
                Chọn nhân vật
              </span>
              <span className="text-xs font-bold text-secondary-30">
                Đang chọn: {selectedPreset.label}
              </span>
            </div>

            <div
              className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-stretch"
              role="radiogroup"
              aria-label="Chọn nhân vật"
            >
              {AVATAR_PRESETS.map((preset) => {
                const isSelected = preset.id === selectedAvatar;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={isConnecting}
                    onClick={() => setSelectedAvatar(preset.id)}
                    className={`rounded-2xl border-2 border-b-4 border-dark-brown p-3 flex flex-col items-center gap-2 text-center transition-transform duration-100 hover:-translate-y-0.5 cursor-pointer disabled:opacity-60 ${
                      isSelected
                        ? "bg-warm-yellow text-on-warm-yellow"
                        : "bg-surface-container-low text-on-surface hover:bg-primary-95"
                    }`}
                  >
                    <div className="relative w-16 h-16 rounded-xl bg-cream border-2 border-dark-brown overflow-hidden shrink-0">
                      <Image
                        src={preset.imageSrc}
                        alt={preset.label}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-title text-sm font-extrabold leading-tight">
                        {preset.label}
                      </span>
                      <span className="text-[11px] font-semibold opacity-80 leading-tight mt-0.5">
                        {preset.subtitle}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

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
    </main>
  );
}
