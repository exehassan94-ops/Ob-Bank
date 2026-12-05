import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import accountController from "../controllers/account.controller.js";

const router = express.Router();

/**
 * - POST /api/accounts/
 * - Create a new account
 * - Protected route
 */

router.post(
  "/",
  authMiddleware.authMiddleware,
  accountController.createAccountController,
);

/**
 * - GET /api/accounts/
 * - Get all existing accounts
 * - Protected route
 */

router.get(
  "/",
  authMiddleware.authMiddleware,
  accountController.getUserAccountController,
);

/**
 * - GET /api/accounts/balance/:accountId
 * - Get logged in user's balancee
 * - Protected route
 */

router.get(
  "/balance/:accountId",
  authMiddleware.authMiddleware,
  accountController.getUserBalanceController,
);

export default router;
