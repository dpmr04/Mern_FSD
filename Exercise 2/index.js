require("dotenv").config();

const express = require("express");
const cookieParser = require("cookie-parser");
const path = require("path");
const connectDB = require("./config/db");
const authRoute = require("./routes/authRoute");
const userRoute = require("./routes/userRoute");
const AppError = require("./utils/appError");
const { getMaxAge } = require("./utils/cookieOptions");
const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is required. Set it in the Exercise 2 .env file.");
}
getMaxAge(process.env.JWT_EXPIRES_IN);

app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "OK", message: "Server is running" });                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           
});
app.use("/api/auth", authRoute);
app.use("/api/users", userRoute);

app.use((_req, _res, next) => {
  next(new AppError(404, "Route not found"));
});
app.use(errorMiddleware);

const startServer = async () => {
  await connectDB();
  const port = process.env.PORT || 5000;
  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
};

if (require.main === module) {
  startServer().catch((error) => {
    console.error(`Failed to start server: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = app;
