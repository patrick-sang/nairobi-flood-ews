import { Application, Router, send, oakCors, log } from "./deps.ts";
import { config } from "./config.ts";
import { setupWebSocket } from "./routes/websocket.ts";
import { apiRouter } from "./routes/api.ts";

// Initialize logger
await log.setup({
  handlers: {
    console: new log.handlers.ConsoleHandler("INFO"),
    file: new log.handgers.FileHandler("DEBUG", {
      filename: "./logs/app.log",
    }),
  },
  loggers: {
    default: {
      level: "INFO",
      handlers: ["console", "file"],
    },
  },
});

const app = new Application();
const router = new Router();

// CORS middleware
app.use(oakCors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE"],
}));

// Logger middleware
app.use(async (ctx, next) => {
  await next();
  log.info(`${ctx.request.method} ${ctx.request.url} - ${ctx.response.status}`);
});

// Static file serving
app.use(async (ctx, next) => {
  const path = ctx.request.url.pathname;
  if (path === "/" || path === "/index.html") {
    await send(ctx, "/index.html", {
      root: `${Deno.cwd()}`,
      immutable: false,
    });
  } else if (path.startsWith("/static/")) {
    await send(ctx, path, {
      root: `${Deno.cwd()}`,
      immutable: true,
    });
  } else {
    await next();
  }
});

// API routes
app.use(apiRouter.routes());
app.use(apiRouter.allowedMethods());

// WebSocket setup
setupWebSocket(app);

// Start server
app.addEventListener("listen", () => {
  log.info(`🚀 Server running on http://localhost:${config.port}`);
  log.info(`📡 WebSocket ready for real-time updates`);
});

await app.listen({ port: config.port });