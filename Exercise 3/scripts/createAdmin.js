require("dotenv").config();

const mongoose = require("mongoose");
const User = require("../model/userSchema");

const requiredVariables = [
  "MONGO_URI",
  "ADMIN_NAME",
  "ADMIN_EMAIL",
  "ADMIN_PASSWORD",
  "ADMIN_AGE",
];

const createAdmin = async () => {
  const missing = requiredVariables.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing environment variables: ${missing.join(", ")}`);
  }

  await mongoose.connect(process.env.MONGO_URI);
  const existingAdmin = await User.findOne({ role: "ADMIN" });
  if (existingAdmin) {
    console.log(`An ADMIN already exists: ${existingAdmin.email}`);
    console.log("No new admin was created.");
    return;
  }

  const admin = new User({
    name: process.env.ADMIN_NAME,
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
    age: Number(process.env.ADMIN_AGE),
    role: "ADMIN",
  });
  await admin.save();
  console.log(`Admin created successfully: ${admin.email}`);
};

createAdmin()
  .catch((error) => {
    if (error.code === 11000) {
      console.error("This email already exists. Use another ADMIN_EMAIL.");
    } else if (error.name === "ValidationError") {
      console.error("Validation failed:");
      Object.values(error.errors).forEach((item) =>
        console.error(` - ${item.message}`)
      );
    } else {
      console.error(`Failed to create admin: ${error.message}`);
    }
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
