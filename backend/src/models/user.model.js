const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    userName: {
      type: String,
      unique: [true, "User name already exists"],
      required: [true, "User name is required"],
    },
    email: {
      type: String,
      unique: [true, "Account already exists with this email address"],
      required: true,
    },

    password: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

const userModel = mongoose.model("users", userSchema)

module.exports = userModel