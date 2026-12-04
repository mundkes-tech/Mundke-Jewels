/*
 * Seed (or re-seed) the catalogue: `npm run seed`.
 *
 * Upserts every product by slug, so it is safe to run repeatedly: new pieces
 * are inserted, existing ones updated in place. Stock is only set when a piece
 * is first inserted, so a reseed never resets live inventory. Also syncs the
 * indexes of every model. Env vars are loaded exactly as Next.js loads them
 * (.env.local, .env, ...). Nothing secret is printed.
 */
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd(), true, { info: () => {}, error: console.error });

async function main() {
  // Imported after the env is loaded.
  const [{ default: mongoose }, { dbConnect }, { Product }, { Order }, { Subscriber }, { Counter }, { seedProducts }] =
    await Promise.all([
      import("mongoose"),
      import("../lib/db"),
      import("../models/Product"),
      import("../models/Order"),
      import("../models/Subscriber"),
      import("../models/Counter"),
      import("./seed-data"),
    ]);

  const conn = await dbConnect();
  console.log(`Connected to database "${conn.connection.name}".`);

  const now = new Date();
  // timestamps: false, so a re-run that changes nothing reports 0 updated (updatedAt is not bumped).
  const result = await Product.bulkWrite(
    seedProducts.map(({ id, isNew, ...fields }, rank) => {
      // Drop options a product no longer has.
      const unset = {
        ...(fields.sizes ? {} : { sizes: "" }),
        ...(fields.metalOptions ? {} : { metalOptions: "" }),
      };
      return {
        updateOne: {
          filter: { slug: fields.slug },
          update: {
            $set: { ...fields, isNewArrival: isNew, rank },
            $setOnInsert: { _id: id, stock: 10, createdAt: now, updatedAt: now },
            ...(Object.keys(unset).length ? { $unset: unset } : {}),
          },
          upsert: true,
        },
      };
    }),
    { timestamps: false },
  );

  await Promise.all([Product.syncIndexes(), Order.syncIndexes(), Subscriber.syncIndexes(), Counter.syncIndexes()]);

  const total = await Product.countDocuments();
  const unchanged = result.matchedCount - result.modifiedCount;
  console.log(
    `Products: ${result.upsertedCount} inserted, ${result.modifiedCount} updated, ${unchanged} unchanged. ${total} in the catalogue.`,
  );

  await mongoose.disconnect();
}

main().catch((error: unknown) => {
  console.error("Seed failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
