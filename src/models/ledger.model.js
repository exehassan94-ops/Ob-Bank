import mongoose from "mongoose";

const legderSchema = new mongoose.Schema({
  account: {
    type: mongoose.Schema.types.objectId,
    ref: "account",
    required: [true, "ledger must be associated with an account"],
    index: true,
    immutable: true,
  },
  amount: {
    type: Number,
    required: [true, "amount is required to create a ledger entry"],
    immutable: true,
  },
  transaction: {
    type: mongoose.Schema.types.objectId,
    ref: "transaction",
    required: [true, "ledger must be associated with an account"],
    index: true,
    immutable: true,
  },
  type: {
    type: "String",
    required: [true, "Ledger type is required"],
    immutable: true,
    enum: {
      values: ["DEBIT", "CREDIT"],
      message: "Type can either be Credit or Debit",
    },
  },
});

function preventLedgerModification() {
  throw new Error("Ledger is immutable and cant be updated");
}

legderSchema.pre("findOneAndUpdate", preventLedgerModification);
legderSchema.pre("findOneAndReplace", preventLedgerModification);
ledgerSchema.pre("findOneAndDelete", preventLedgerModification);
legderSchema.pre("updateOne", preventLedgerModification);
legderSchema.pre("deleteOne", preventLedgerModification);
ledgerSchema.pre("remove", preventLedgerModification);
ledgerSchema.pre("deleteMany", preventLedgerModification);
ledgerSchema.pre("updateMany", preventledgermodification);

const ledgerModel = mongoose.model("ledger", ledgerSchema);

export default ledgerModel;
