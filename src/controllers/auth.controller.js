import userModel from "../models/user.model.js";
import jwt from "jsonwebtoken";
import emailService from "../services/email.js";

/**
 * - user register controller
 * - POST /api/auth/register/
 */
async function userRegisterController(req, res) {
  const { email, password, name } = req.body;
  const doesExist = await userModel.findOne({
    email: email,
  });

  if (doesExist) {
    return res.status(422).json({
      message: "User with this email already exists",
    });
  }

  const user = await userModel.create({
    email,
    password,
    name,
  });

  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
    expiresIn: "3d",
  });

  res.cookie("token", token);
  res.status(201).json({
    user: {
      _id: user._id,
      email: user.email,
      name: user.name,
    },
  });

  await emailService.sendRegistrationEmail(user.email, user.name);
}

/**
 * - User Login controller
 * - POST /api/auth/login/
 */

async function userLoginController(req, res) {

  const { email, password } = req.body;

  const user = await userModel.findOne({ email })
  .select("+password");

  if (!user) {
    return res.status(401).json({
      message: "No user found with this email",
    });
  }

  const isValidPassword = await user.comparePassword(password);

  if (!isValidPassword) {
    return res.status(401).json({
      message: "Invalid password",
    });
  }

  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
    expiresIn: "3d",
  });

  res.cookie("token", token);
  res.status(200).json({
    user: {
      _id: user._id,
      email: user.email,
      name: user.name,
    },
    message: "Logged in 200!"
  });
}

export default { userRegisterController, userLoginController };
