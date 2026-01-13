import express, { Router } from "express";
import { getMovies } from "../controllers/movie.controller.js";

const router: Router = express.Router();

router.get("/", getMovies);

export default router;
