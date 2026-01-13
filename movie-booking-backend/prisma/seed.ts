import { PrismaClient, SeatStatus } from "@prisma/client";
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

function create5x5Seats(): { label: string; status: SeatStatus }[] {
  const seats = [];
  const rows = ["A", "B", "C", "D", "E"];
  const cols = [1, 2, 3, 4, 5];
  for (const row of rows) {
    for (const col of cols) {
      seats.push({ label: `${row}${col}`, status: "AVAILABLE" });
    }
  }
  return seats;
}

async function main() {
  console.log("🌱 Seeding database...");

  try {
    await redis.connect();
  } catch (err) {
    console.error("⚠️ Could not connect to Redis to clear cache after seeding:", err);
  }

  const moviesData = [
    {
      name: "The Matrix",
      posterUrl: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400&h=600&fit=crop",
      description: "A computer hacker learns about the true nature of reality and his role in the war against its controllers.",
    },
    {
      name: "Inception",
      posterUrl: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=400&h=600&fit=crop",
      description: "A skilled thief is given a chance at redemption if he can pull off an impossible heist.",
    },
    {
      name: "Interstellar",
      posterUrl: "https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?w=400&h=600&fit=crop",
      description: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
    },
    {
      name: "The Dark Knight",
      posterUrl: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=600&fit=crop",
      description: "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
    },
  ];

  for (const movieData of moviesData) {
    const movie = await prisma.movie.create({
      data: {
        name: movieData.name,
        posterUrl: movieData.posterUrl,
        description: movieData.description,
        shows: {
          create: [
            {
              showTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
              seats: {
                create: create5x5Seats(),
              },
            },
            {
              showTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
              seats: {
                create: create5x5Seats(),
              },
            },
            {
              showTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
              seats: {
                create: create5x5Seats(),
              },
            },
          ],
        },
      },
    });

    console.log(`✅ Created movie: ${movie.name} with 3 shows, each with 25 seats (5x5 grid)`);
  }

  try {
    const deleted = await redis.del("movies:all");
    console.log(
      `🧹 Cleared movies cache in Redis after seeding (${deleted > 0 ? "deleted" : "was empty"})`
    );
  } catch (err) {
    console.error("⚠️ Failed to clear movies cache in Redis after seeding:", err);
  }

  console.log("🎉 Seeding completed!");
}

main()
  .catch((e) => {
    console.error("❌ Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    try {
      await redis.quit();
    } catch {
    }
  });
