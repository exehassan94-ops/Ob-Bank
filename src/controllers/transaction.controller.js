import ledgerModel from "../models/ledger.model.js";
import transactionModel from "../models/transaction.model.js";
import emailService from "../services/email.js";
import accountModel from "../models/account.model.js";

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
/**
 * 1. Validate request
 */
async function createTransaction() {
  const { fromAccount, toAccount, amount, idenpotencyKey } = req.body;

  if (!fromAccount || !toAccount || !amount || !idenpotencyKey) {
    return res.status(400).json({
      message: "Details are required",
    });
  }

  const fromUserAccount = await accountModel.findOne({
    _id: fromAccount,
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
}
