import accountModel from "../models/account.model.js";
import jwt from "jsonwebtoken";
import userModel from "../models/user.model.js";

async function authMiddleware(req, res, next) {
  const token = req.cookies?.token || req.headers.authorization?.splits(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "Unauthorized access, token is missing",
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

async function authSystemMiddleware(req, res, next) {
  const token = req.cookies?.token || req.headers.authorization?.splits(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "Unauthorized access, toke is missing",
    });
  }

  try {
    const decode = jwt.verify(token, process.env.JWT_SECRET);
    const user = await userModel.findById(decode.userId).select("+systemUser");

    if (!user.systemUser) {
      return res.status(403).json({
        message: "Unauthorised access, not a system user",
      });
    }
    req.user = user;
    return next();
  } catch (err) {
    res.status(401).json({
      message: "Unauthorised access, token not found/expired",
    });
  }
}

export default {
  authMiddleware,
  authSystemMiddleware,
};
