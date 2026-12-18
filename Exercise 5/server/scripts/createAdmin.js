require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../model/userSchema");

async function createAdmin() {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_AGE } = process.env;
  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD || !ADMIN_AGE) {
    throw new Error("ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_AGE are required");
  }

  await connectDB();
  const existingAdmin = await User.findOne({ role: "ADMIN" }).select("_id");
  if (existingAdmin) throw new Error("An ADMIN account already exists");

  const existingEmail = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() }).select("_id");
  if (existingEmail) throw new Error("ADMIN_EMAIL is already used by another account");

  await User.create({
    name: ADMIN_NAME,
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    age: Number(ADMIN_AGE),
    role: "ADMIN",
  });
  console.log("ADMIN account created");
}

createAdmin()
  .catch((error) => {
    console.error(`Admin creation failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
