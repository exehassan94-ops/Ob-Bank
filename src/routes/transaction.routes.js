import { Router } from "express";
import authMiddleware from "../middleware/auth.middleware.js";

const transactionRoutes = Router();

/**
 * - POST /api/transactions/
 * - Create a new transaction 
 */

transactionRoutes.post("/", authMiddleware.authMiddleware);