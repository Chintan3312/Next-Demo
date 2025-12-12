import fs from "fs";
import path from "path";

const dbPath = path.join(process.cwd(), "library", "DataDb.json");

export function readDB() {
  try {
    const jsonData = fs.readFileSync(dbPath, "utf-8");
    return JSON.parse(jsonData);
  } catch (error) {
    console.error("DB read error:", error);
    return [];
  }
}

export function writeDB(data) {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error("DB write error:", error);
    return false;
  }
}
