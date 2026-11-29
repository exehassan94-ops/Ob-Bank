import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import accountController from "../controllers/account.controller.js";

const router = express.Router();

/**
 * - POST /apu/accounts/
 * - Create a new account 
 * - Protected route
 */

router.post("/", authMiddleware.authMiddleware, accountController.createAccountController);

export default router;