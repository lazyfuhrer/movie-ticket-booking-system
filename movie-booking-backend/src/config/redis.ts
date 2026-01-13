import { createClient, RedisClientType } from "redis";

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";
const redis: RedisClientType = createClient({ url: redisUrl }) as RedisClientType;

redis.on("error", (err: Error) => console.error("Redis error", err));

await redis.connect();

export default redis;
