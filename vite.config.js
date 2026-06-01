import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { pathToFileURL } from "node:url";

function localApi() {
  const routes = new Map([
    ["/api/square/create-checkout", "api/square/create-checkout.js"],
    ["/api/square/webhook", "api/square/webhook.js"],
  ]);

  return {
    name: "local-api",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const pathname = req.url?.split("?")[0];
        const target = routes.get(pathname);
        if (!target) return next();

        try {
          const moduleUrl = pathToFileURL(path.resolve(process.cwd(), target)).href;
          const { default: handler } = await import(moduleUrl);
          await handler(req, res);
        } catch (error) {
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: error.message || "Local API request failed." }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  Object.assign(process.env, env);

  return {
    base: "/BlackRidge-AI-Consultants/",
    plugins: [react(), localApi()],
  };
});
