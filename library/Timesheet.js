import { readDB, writeDB } from "./DataDb.js";

export async function setIdData(dataObj) {
  const db = readDB();
  const index = db.findIndex((u) => u.id === dataObj.id);

  if (index !== -1) {
    db[index] = { ...db[index], ...dataObj };
  } else {
    db.push(dataObj);
  }

  writeDB(db);
  return true;
}

export async function getIdData({ id }) {
  const db = readDB();
  const userdata = db.find((u) => u.id === id);
  if (!userdata) throw new Error("No Data Found");
  return { userdata };
}

export async function getAllData() {
  const db = readDB();
  if (!db.length) throw new Error("No Data Found");
  return { data: db };
}
