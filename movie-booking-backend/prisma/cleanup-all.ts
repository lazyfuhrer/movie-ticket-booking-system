import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { createClient } from "redis";
import "dotenv/config";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set in environment variables");
}

const connectionString: string = process.env.DATABASE_URL;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";
const redis = createClient({ url: redisUrl });
redis.on("error", (err: Error) => console.error("Redis error", err));

async function cleanupAll() {
  console.log("🧹 Starting complete database and cache cleanup...");

  try {
    await redis.connect();
    console.log("✓ Connected to Redis");

    console.log("\n🗑️  Deleting all data...");
    console.log("Deleting bookings...");
    const deletedBookings = await prisma.booking.deleteMany({});
    console.log(`✓ ${deletedBookings.count} bookings deleted`);

    console.log("Deleting seats...");
    const deletedSeats = await prisma.seat.deleteMany({});
    console.log(`✓ ${deletedSeats.count} seats deleted`);

    console.log("Deleting shows...");
    const deletedShows = await prisma.show.deleteMany({});
    console.log(`✓ ${deletedShows.count} shows deleted`);

    console.log("Deleting movies...");
    const deletedMovies = await prisma.movie.deleteMany({});
    console.log(`✓ ${deletedMovies.count} movies deleted`);

    console.log("Deleting users...");
    const deletedUsers = await prisma.user.deleteMany({});
    console.log(`✓ ${deletedUsers.count} users deleted`);

    console.log("\n🗑️  Clearing Redis cache...");
    const moviesCacheDeleted = await redis.del("movies:all");
    console.log(`✓ Movies cache cleared (${moviesCacheDeleted > 0 ? "deleted" : "was empty"})`);

    const seatBlockKeys = await redis.keys("seat_block:*");
    if (seatBlockKeys.length > 0) {
      const deletedBlocks = await redis.del(seatBlockKeys);
      console.log(`✓ ${seatBlockKeys.length} seat block keys cleared`);
    } else {
      console.log("✓ No seat block keys to clear");
    }

    console.log("\n🎉 Complete cleanup finished! All database data and cache cleared.");
  } catch (error) {
    console.error("❌ Error during complete cleanup:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
    await redis.quit();
  }
}

cleanupAll()
  .catch((e) => {
    console.error("❌ Error:", e);
    process.exit(1);
  });
