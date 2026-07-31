require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/userSchema");

async function run() {
  const email = process.argv[2] || "admin@bookstory.com";
  const password = process.argv[3] || "admin123";
  const name = process.argv[4] || "Admin";

  await mongoose.connect(process.env.MONGO_URI);

  let user = await User.findOne({ email });
  if (user) {
    user.role = "admin";
    user.password = await bcrypt.hash(password, 10);
    user.name = name;
    await user.save();
    console.log(`Updated existing user to admin: ${email}`);
  } else {
    await User.create({
      email,
      name,
      password: await bcrypt.hash(password, 10),
      role: "admin",
    });
    console.log(`Created admin: ${email}`);
  }

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
