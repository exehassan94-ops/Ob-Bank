import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    fromAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "account",
      required: [true, "You must need an account to receive/send money"],
      index: true,
    },
    toAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "account",
      required: [true, "You must need an account to receive/send money"],
      index: true,
    },
    status: {
      type: String,
      default: "PENDING",
      enums: {
        values: ["PENDING", "FULFILLED", "REJECTED", "REVERSED"],
        message: "Status must be PENDING, FULFILLED, REJECTED, or REVERSED",
      },
    },
    amount: {
      type: Number,
      required: [true, "Enter the amount to complete the transaction"],
      min: [
        1,
        "Minimum 1 is required to complete the transaction, amount cant be 0 or negative",
      ],
    },
    idempotencyKey: {
      type: String,
      required: [true, "Idempotency key is required to create a transaction"],
      index: true,
      unique: true,
    },
  },
  {
    timestamps: true,
  },
);

const transactionModel = mongoose.model("transaction", transactionSchema);

export default transactionModel;