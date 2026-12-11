export type LiveSyncSliceName = "admin" | "ops" | "orders" | "requests";

export type LiveSyncEnvelope<T = unknown> = {
  slice: LiveSyncSliceName;
  data: T;
  updatedAt: number;
  sourceClientId: string;
};

export type LiveHubSnapshot = {
  admin?: LiveSyncEnvelope;
  ops?: LiveSyncEnvelope;
  orders?: LiveSyncEnvelope;
  requests?: LiveSyncEnvelope;
};

type ServerHubState = {
  snapshot: LiveHubSnapshot;
  subscribers: Set<ReadableStreamDefaultController<Uint8Array>>;
};

const GLOBAL_HUB_KEY = "__bestBuysLiveSyncHub";
const ENCODER = new TextEncoder();

function getServerHub(): ServerHubState {
  const g = globalThis as Record<string, unknown>;
  if (!g[GLOBAL_HUB_KEY]) {
    g[GLOBAL_HUB_KEY] = {
      snapshot: {},
      subscribers: new Set(),
    } satisfies ServerHubState;
  }
  return g[GLOBAL_HUB_KEY] as ServerHubState;
}

function broadcastSse(envelope: LiveSyncEnvelope) {
  const hub = getServerHub();
  const frame = ENCODER.encode(`event: sync\ndata: ${JSON.stringify(envelope)}\n\n`);
  for (const controller of Array.from(hub.subscribers)) {
    try {
      controller.enqueue(frame);
    } catch {
      hub.subscribers.delete(controller);
    }
  }
}

export async function handleLiveSyncRequest(
  request: Request,
): Promise<Response | null> {
  const url = new URL(request.url, "http://localhost");
  const path = url.pathname;

  if (path === "/api/live-sync") {
    const hub = getServerHub();
    if (request.method === "GET") {
      return new Response(JSON.stringify(hub.snapshot), {
        status: 200,
        headers: {
          "content-type": "application/json",
          "cache-control": "no-store",
        },
      });
    }

    if (request.method === "POST") {
      try {
        const body = (await request.json()) as Partial<LiveSyncEnvelope>;
        if (
          !body.slice ||
          !["admin", "ops", "orders", "requests"].includes(body.slice) ||
          body.data === undefined
        ) {
          return new Response(JSON.stringify({ ok: false, error: "Invalid slice payload" }), {
            status: 400,
            headers: { "content-type": "application/json" },
          });
        }
        const incomingAt =
          typeof body.updatedAt === "number" && Number.isFinite(body.updatedAt)
            ? body.updatedAt
            : Date.now();
        const current = hub.snapshot[body.slice];
        if (!current || incomingAt >= current.updatedAt) {
          const envelope: LiveSyncEnvelope = {
            slice: body.slice,
            data: body.data,
            updatedAt: incomingAt,
            sourceClientId: String(body.sourceClientId ?? "server"),
          };
          hub.snapshot[body.slice] = envelope;
          broadcastSse(envelope);
        }
        return new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      } catch {
        return new Response(JSON.stringify({ ok: false, error: "Bad JSON" }), {
          status: 400,
          headers: { "content-type": "application/json" },
        });
      }
    }
  }

  if (path === "/api/live-stream" && request.method === "GET") {
    const hub = getServerHub();
    let controllerRef: ReadableStreamDefaultController<Uint8Array> | null = null;
    let keepAliveTimer: ReturnType<typeof setInterval> | null = null;

    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controllerRef = controller;
        hub.subscribers.add(controller);
        controller.enqueue(ENCODER.encode("event: ready\ndata: ok\n\n"));
        keepAliveTimer = setInterval(() => {
          try {
            controller.enqueue(ENCODER.encode(": ping\n\n"));
          } catch {
            if (keepAliveTimer) clearInterval(keepAliveTimer);
            hub.subscribers.delete(controller);
          }
        }, 20000);
      },
      cancel() {
        if (keepAliveTimer) clearInterval(keepAliveTimer);
        if (controllerRef) hub.subscribers.delete(controllerRef);
      },
    });

    return new Response(stream, {
      status: 200,
      headers: {
        "content-type": "text/event-stream",
        "cache-control": "no-cache, no-transform",
        connection: "keep-alive",
      },
    });
  }

  return null;
}

// Unique tab client ID to avoid applying our own echoed pushes
const CLIENT_ID = `tab-${Math.random().toString(36).slice(2)}-${Date.now().toString(36)}`;

export function getTabClientId(): string {
  return CLIENT_ID;
}

function isBrowserHttp(): boolean {
  if (typeof window === "undefined") return false;
  if (typeof navigator !== "undefined" && navigator.userAgent.toLowerCase().includes("jsdom")) {
    return false;
  }
  return window.location.protocol === "http:" || window.location.protocol === "https:";
}

export async function fetchLiveSnapshot(): Promise<LiveHubSnapshot | null> {
  if (!isBrowserHttp()) return null;
  try {
    const res = await fetch("/api/live-sync", { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as LiveHubSnapshot;
  } catch {
    return null;
  }
}

export async function pushLiveSlice<T>(slice: LiveSyncSliceName, data: T): Promise<void> {
  if (!isBrowserHttp()) return;
  try {
    const envelope: LiveSyncEnvelope<T> = {
      slice,
      data,
      updatedAt: Date.now(),
      sourceClientId: CLIENT_ID,
    };
    await fetch("/api/live-sync", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(envelope),
    });
  } catch {
    // non-blocking fallback if server unreachable
  }
}

export function subscribeLiveStream(
  onEnvelope: (envelope: LiveSyncEnvelope) => void,
): () => void {
  if (!isBrowserHttp() || typeof EventSource === "undefined") {
    return () => {};
  }

  let closed = false;
  let es: EventSource | null = null;

  const connect = () => {
    if (closed) return;
    es = new EventSource("/api/live-stream");
    es.addEventListener("sync", (event) => {
      try {
        const envelope = JSON.parse((event as MessageEvent).data) as LiveSyncEnvelope;
        if (envelope.sourceClientId === CLIENT_ID) return;
        onEnvelope(envelope);
      } catch {
        // ignore malformed frame
      }
    });
  };

  connect();

  return () => {
    closed = true;
    es?.close();
  };
}
