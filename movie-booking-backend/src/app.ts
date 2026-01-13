import express, { Express } from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import movieRoutes from "./routes/movie.routes.js";
import bookingRoutes from "./routes/booking.routes.js";
import errorMiddleware from "./middlewares/error.middleware.js";

const app: Express = express();

app.use(cors());
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/movies", movieRoutes);
app.use("/booking", bookingRoutes);

app.use(errorMiddleware);

export default app;
