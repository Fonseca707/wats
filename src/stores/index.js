import { createJsonStore } from "./jsonStore.js";
import { createPostgresStore } from "./postgresStore.js";

export function createStore(config) {
  if (config.dataProvider === "postgres") {
    return createPostgresStore(config);
  }

  return createJsonStore(config);
}
