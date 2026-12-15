import { Elysia } from "elysia";
import { env } from "./config/env";
import { healthModule } from "./modules/health";
import { usersRoute } from "./routes/users-route";
import { errorHandler } from "./utils/errors";

const app = new Elysia()
  .use(errorHandler)
  .use(healthModule)
  .use(usersRoute)
  .listen(env.port);

console.log(
  `Server running at http://${app.server?.hostname}:${app.server?.port}`
);

export type App = typeof app;
