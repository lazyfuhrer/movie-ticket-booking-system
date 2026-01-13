import prisma from "../config/prisma.js";
import redis from "../config/redis.js";

const MOVIES_CACHE_KEY = "movies:all";
const CACHE_TTL = 3600;

export const getMoviesWithShows = async (): Promise<any[]> => {
  const cachedMovies = await redis.get(MOVIES_CACHE_KEY);

  if (cachedMovies) {
    return JSON.parse(cachedMovies);
  }

  const movies = await prisma.movie.findMany({
    include: {
      shows: {
        include: {
          seats: true,
        },
        orderBy: {
          showTime: "asc",
        },
      },
    },
  });

  await redis.setEx(MOVIES_CACHE_KEY, CACHE_TTL, JSON.stringify(movies));

  return movies;
};
