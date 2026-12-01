import mongoose from "mongoose";

const ledgerSchema = new mongoose.Schema(
  {
    account: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "account",
      required: [true, "Ledger must be associated with an account"],
      index: true,
      immutable: true,
    },

    amount: {
      type: Number,
      required: [true, "Amount is required to create a ledger entry"],
      min: [0.01, "Ledger amount must be greater than zero"],
      immutable: true,
    },

    transaction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "transaction",
      required: [true, "Ledger must be associated with a transaction"],
      index: true,
      immutable: true,
    },

    type: {
      type: String,
      required: [true, "Ledger type is required"],
      enum: {
        values: ["DEBIT", "CREDIT"],
        message: "Type must be CREDIT or DEBIT",
      },
      immutable: true,
    },
  },
  {
    timestamps: true,
  },
);

// Prevent ledger entries from being modified or deleted.
function preventLedgerModification() {
  throw new Error("Ledger entries cannot be modified or deleted");
}

const blockedOperations = [
  "updateOne",
  "updateMany",
  "findOneAndUpdate",
  "findOneAndReplace",
  "deleteOne",
  "deleteMany",
  "findOneAndDelete",
];

blockedOperations.forEach((operation) => {
  ledgerSchema.pre(operation, preventLedgerModification);
});

const ledgerModel = mongoose.model("ledger", ledgerSchema);

export default ledgerModel;