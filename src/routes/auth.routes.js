import express from "express";
import authController from "../controllers/auth.controller.js";

const authRouter = express.Router();

authRouter.post("/register", authController.userRegisterController);

authRouter.post("/login", authController.userLoginController);

export default authRouter;