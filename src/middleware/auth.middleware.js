import accountModel from "../models/account.model.js";
import jwt from "jsonwebtoken";
import userModel from "../models/user.model.js";

async function authMiddleware(req, res, next) {
  const token = req.cookies?.token || req.headers.authorization?.splits(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "Unauthorized access, toke is missing",
    });
  }

  try {
    const decode = jwt.verify(token, process.env.JWT_SECRET);
    const user = await userModel.findById(decode.userId);

    req.user = user;

    return next();
  } catch (err) {
    return res.status(401).json({
      message: "Unauthorized access, token is invalid",
    });
  }
}

export default {
  authMiddleware,
};
