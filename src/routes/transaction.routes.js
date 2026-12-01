import { Router } from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import transactionController from "../controllers/transaction.controller.js";
import emailServices from "../services/email.js";

const transactionRoutes = Router();

transactionRoutes.post(
  "/",
  authMiddleware.authMiddleware,
  transactionController.createTransaction,
);

/**
 * POST /api/transaction/initial-funding/
 * Create initial funds transaction from system user
 * ↓

*/

transactionRoutes.post(
  "/system/initial-funding",
  authMiddleware.authSystemMiddleware,
  transactionController.createInitialFunds,
);

export default transactionRoutes;
