import { CAFE_ROOM_NAME } from "@quan-co/shared";
import { createCafeGameServer, loadWorkspaceEnv, parseGameEnv } from "./server.js";

async function main(): Promise<void> {
  loadWorkspaceEnv();
  const config = parseGameEnv(process.env);
  const server = createCafeGameServer(config.corsOrigins);

  await server.listen(config.port);
  console.log(
    `[game] Quán Cờ Vỉa Hè server listening on http://localhost:${config.port} (room: ${CAFE_ROOM_NAME})`,
  );
}

main().catch((error: unknown) => {
  console.error("[game] Failed to start server:", error);
  process.exit(1);
});
