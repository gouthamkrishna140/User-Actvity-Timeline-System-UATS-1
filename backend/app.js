import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import { connectDB } from "./config/db.js";
import userRoutes from "./routes/UserRoutes.js";
import documentRoutes from "./routes/DocumentRoutes.js";
import activityRoutes from "./routes/ActivityRoutes.js";
import errorHandler from "./middleware/ErrorHandlerMiddleware.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

app.use("/api/users", userRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/activities", activityRoutes);

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "UATS backend running",
    timestamp: new Date(),
  });
});

app.use((req, res) => {
  res
    .status(404)
    .json({ success: false, message: `Route ${req.originalUrl} not found` });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
