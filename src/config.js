import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

dotenv.config({ path: path.join(rootDir, ".env") });

export function getConfig() {
  return {
    rootDir,
    port: Number(process.env.PORT || 3000),
    dataProvider: String(process.env.DATA_PROVIDER || "json").trim().toLowerCase(),
    databaseUrl: String(process.env.DATABASE_URL || "").trim(),
    dataFile: process.env.DATA_FILE
      ? path.resolve(rootDir, process.env.DATA_FILE)
      : path.join(rootDir, "data", "messages.json")
  };
}
