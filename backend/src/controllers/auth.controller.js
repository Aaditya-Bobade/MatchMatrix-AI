const userModel = require("../models/user.model.js");
const blacklistModel = require("../models/blacklist.model.js");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const registerUser = async (req, res) => {
  try {
    const { userName, email, password } = req.body;
    console.log(userName, email, password);

    if (!userName || !email || !password) {
      return res.status(400).json({
        message: "Please provide username, email and password",
      });
    }

    const isExists = await userModel.findOne({
      $or: [{ userName }, { email }],
    });

    if (isExists) {
      return res.status(400).json({
        message: "Account already exists with this email address or username",
      });
    }

    const hashPass = await bcrypt.hash(password, 10);

    const user = await userModel.create({
      userName,
      email,
      password: hashPass,
    });

    const token = await jwt.sign(
      { id: user._id, userName: user.userName },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    res.cookie("token", token);

    return res.status(200).json({
      message: "User registered successfully",
      user: {
        id: user._id,
        userName: user.userName,
        email: user.email,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to register user!",
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await userModel.findOne({ email });
    if (!user)
      return res.status(400).json({
        message: "Invalid email or password",
      });

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch)
      return res.status(400).json({
        message: "Invalid email or password",
      });

    const token = await jwt.sign(
      { id: user._id, userName: user.userName },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    res.cookie("token", token);

    res.status(200).json({
      message: "User logged in successfully",
      user: {
        id: user._id,
        username: user.userName,
        email: user.email,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to login user!",
    });
  }
};

const logoutUser = async (req, res) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.status(400).json({
        message: "You are not logged in!",
      });
    }

    await blacklistModel.create({
      token,
    });

    res.clearCookie("token");
    return res.status(200).json({
      message: "User logged out successfully!",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to logout!",
    });
  }
};

const getUser = async (req, res) => {
  try {
    const user = await userModel.findById(req.user.id);

    if (!user) {
      return res.status(400).json({
        message: "User not found!",
      });
    }
    return res.status(200).json({
      message: "User fetched successfully",
      user: {
        id: user._id,
        userName: user.userName,
        email: user.email,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch user!",
    });
  }
};

module.exports = { registerUser, loginUser, logoutUser, getUser };
