import userModel from "../models/user.model.js";
import jwt from "jsonwebtoken";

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

  res.cookie("token", token)
  res.status(201).json({
    user: {
      _id: user._id,
      email: user.email,
      name: user.name
    }
  });

}

export default { userRegisterController };
