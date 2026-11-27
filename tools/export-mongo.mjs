// Exports every collection of the old sas-homes MongoDB to <out>/<collection>.json
// for `php artisan sas:import-mongo <out>`.
//
// Run it from inside the old sas-homes folder (it already has the "mongodb" package):
//   MONGO_URL="mongodb+srv://..." DB_NAME="..." node /path/to/sas-backend/tools/export-mongo.mjs ./mongo-export
import { MongoClient, BSON } from "mongodb";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const out = process.argv[2] || "./mongo-export";
const url = process.env.MONGO_URL;
if (!url) {
  console.error("Set MONGO_URL (and DB_NAME) first.");
  process.exit(1);
}

const client = new MongoClient(url);
await client.connect();
const db = client.db(process.env.DB_NAME || "healthcare_admin");
mkdirSync(out, { recursive: true });

for (const { name } of await db.listCollections().toArray()) {
  const docs = await db.collection(name).find({}).toArray();
  const lines = docs.map((d) => BSON.EJSON.stringify(d, { relaxed: true }));
  writeFileSync(join(out, `${name}.json`), lines.join("\n") + "\n");
  console.log(`${name.padEnd(20)} ${docs.length}`);
}

await client.close();
console.log(`\nSaved to ${out}. These files contain patient data - delete them after importing.`);
