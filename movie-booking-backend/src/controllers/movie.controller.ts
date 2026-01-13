import { Request, Response, NextFunction } from "express";
import { getMoviesWithShows } from "../services/movie.service.js";

export const getMovies = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const movies = await getMoviesWithShows();
    res.json(movies);
  } catch (error) {
    next(error);
  }
};
