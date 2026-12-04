import ledgerModel from "../models/ledger.model.js";
import transactionModel from "../models/transaction.model.js";
import emailService from "../services/email.js";
import accountModel from "../models/account.model.js";
import mongoose from "mongoose";

/**
 * - Create a new transaction
 * THE 10-STEP TRANSFER FLOW:
 *
 * 1. Validate request
 * 2. Validate idempotency key
 * 3. Check account status
 * 4. Derive sender balance from ledger
 * 5. Create transaction (PENDING)
 * 6. Create DEBIT ledger entry
 * 7. Create CREDIT ledger entry
 * 8. Mark transaction COMPLETED
 * 9. Commit MongoDB session
 * 10. Send email notification
 */

async function createTransaction(req, res) {
  /**
   * 1. Validate request
   */
  const { fromAccount, toAccount, amount, idempotencyKey } = req.body;

  if (
    !fromAccount ||
    !toAccount ||
    !idempotencyKey ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    return res.status(400).json({
      message: "Valid transaction details are required",
    });
  }

  const fromUserAccount = await accountModel.findOne({
    _id: fromAccount,
    user: req.user._id,
  });
  const toUserAccount = await accountModel.findOne({
    _id: toAccount,
  });

  if (!fromUserAccount || !toUserAccount) {
    return res.status(400).json({
      message: "Invalid, Account not found",
    });
  }

  /**
   * 2. Validate Idempotency Key
   */
  const isTransactionAlreadyExist = await transactionModel.findOne({
    idempotencyKey: idempotencyKey,
  });

  if (isTransactionAlreadyExist) {
    if (isTransactionAlreadyExist.status === "FULFILLED") {
      return res.status(200).json({
        message: "Transaction processed",
        transaction: isTransactionAlreadyExist,
      });
    }

    if (isTransactionAlreadyExist.status === "PENDING") {
      return res.status(200).json({
        message: "Transaction is in process",
      });
    }

    if (isTransactionAlreadyExist.status === "REJECTED") {
      return res.status(500).json({
        message: "previous Transaction attempt failed",
      });
    }

    if (isTransactionAlreadyExist.status === "REVERSED") {
      return res.status(500).json({
        message:
          "Previous transaction attempt has been reversed, please try again!",
      });
    }
  }

  /**
   * 3. Check account status
   */
  if (
    fromUserAccount.status !== "ACTIVE" ||
    toUserAccount.status !== "ACTIVE"
  ) {
    return res.status(400).json({
      message:
        "Sender and receiver's account must be ACTIVE to precess the transaction",
    });
  }

  /**
   * 4. Derive sender balance from ledger
   */
  const balance = await fromUserAccount.getBalance();

  if (balance < amount) {
    await emailService.sendTransactionFailedEmail(
      req.user.email,
      req.user.name,
      amount,
      toAccount,
      "Insufficient balance in your account.",
    );
    return res.status(400).json({
      message: `Insufficient Balance, ${balance}`,
    });
  }

  /**
   * 5. Create transaction. Default state == (PENDING);
   */
  const session = await mongoose.startSession();
  let transaction;

  try {
    session.startTransaction();

    [transaction] = await transactionModel.create(
      [
        {
          fromAccount,
          toAccount,
          amount,
          idempotencyKey,
          status: "PENDING",
        },
      ],
      { session },
    );

    /**
     * 6. Create DEBIT ledger entry
     */
    await ledgerModel.create(
      [
        {
          account: fromAccount,
          amount,
          transaction: transaction._id,
          type: "DEBIT",
        },
      ],
      { session },
    );

    /**
     * 7. Create CREDIT ledger entry
     */
    await ledgerModel.create(
      [
        {
          account: toAccount,
          amount,
          transaction: transaction._id,
          type: "CREDIT",
        },
      ],
      { session },
    );

    /**
     * 8. Mark/Update status "FULFILLED"
     */
    transaction.status = "FULFILLED";
    await transaction.save({ session });

    /**
     * 9. Commit MongoDB Session
     */
    await session.commitTransaction();
  } catch (error) {
    await session.abortTransaction();
    console.error("Transaction error:", error);

    await emailService.sendTransactionFailedEmail(
      req.user.email,
      req.user.name,
      amount,
      toAccount,
      "Something went wrong while processing your transaction.",
    );
    return res.status(500).json({ message: "Transaction failed" });
  } finally {
    session.endSession();
  }

  /**
   * 10. Send email notification
   */
  await emailService.sendTransactionEmail(
    req.user.email,
    req.user.name,
    amount,
    toAccount,
  );

  return res.status(201).json({
    message: "Transaction completed successfully",
    transaction,
    balance,
  });
}

async function createInitialFunds(req, res) {
  const { toAccount, amount, idempotencyKey } = req.body;

  if (
    !toAccount ||
    !idempotencyKey ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    return res.status(400).json({
      message: "toAccount, amount and idempotencyKey are required",
    });
  }

  const toUserAccount = await accountModel.findOne({ _id: toAccount });
  if (!toUserAccount) {
    return res.status(400).json({ message: "toAccount not found" });
  }

  const fromUserAccount = await accountModel.findOne({
    systemUser: true,
    user: req.user._id,
  });
  if (!fromUserAccount) {
    return res.status(400).json({ message: "System user account not found" });
  }

  const session = await mongoose.startSession();
  let transaction;

  try {
    session.startTransaction();

    [transaction] = await transactionModel.create(
      [
        {
          fromAccount: fromUserAccount._id,
          toAccount,
          amount,
          idempotencyKey,
          status: "PENDING",
        },
      ],
      { session },
    );

    await ledgerModel.create(
      [
        {
          account: fromUserAccount._id,
          amount,
          transaction: transaction._id,
          type: "DEBIT",
        },
      ],
      { session },
    );

    await ledgerModel.create(
      [
        {
          account: toAccount,
          amount,
          transaction: transaction._id,
          type: "CREDIT",
        },
      ],
      { session },
    );

    transaction.status = "FULFILLED";
    await transaction.save({ session });

    await session.commitTransaction();
  } catch (error) {
    await session.abortTransaction();
    console.error("Initial funding error:", error);
    return res.status(500).json({ message: "Initial funding failed" });
  } finally {
    session.endSession();
  }

  return res.status(201).json({
    message: "Initial fund transaction fulfilled",
    transaction,
  });
}

export default {
  createTransaction,
  createInitialFunds,
};