require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../model/userSchema");

async function createAdmin() {
  await connectDB();
  await User.deleteMany({ role: "ADMIN" });
  await User.create({
    name: process.env.ADMIN_NAME,
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
    age: process.env.ADMIN_AGE,
    role: "ADMIN",
  });
  console.log("ADMIN created");
  await mongoose.disconnect();
}

createAdmin().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
