require("dotenv").config();

const express = require("express");
const cookieParser = require("cookie-parser");
const connectDB = require("./config/db");
const authRoute = require("./routes/authRoute");
const requestRoute = require("./routes/requestRoute");
const AppError = require("./utils/appError");
const errorMiddleware = require("./middleware/errorMiddleware");

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is required");
}

const app = express();

app.use(express.json());
app.use(cookieParser());

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "OK", message: "Server is running" });
});
app.use("/api/auth", authRoute);
app.use("/api/requests", requestRoute);
app.use((_req, _res, next) => next(new AppError(404, "Route not found")));
app.use(errorMiddleware);

async function startServer() {
  await connectDB();
  const port = process.env.PORT || 5000;
  return app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error(`Failed to start server: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = { app, startServer };
