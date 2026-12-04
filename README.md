# 🏦 Banking Backend

A backend-only banking application built with **Node.js**, **Express** and **MongoDB**. It supports user registration and login, multiple accounts per user, and safe money transfers backed by a double-entry ledger. A dedicated **system user** can issue initial funds so you can test transfers right away.

## ✨ Features

- **User authentication**: register and log in
- **Accounts**: each user can own accounts with a status (`ACTIVE`, `FROZEN`, `CLOSED`) and a currency (default `INR`)
- **Transactions**: transfer money between accounts
- **Double-entry ledger**: every transfer creates a `DEBIT` and a `CREDIT` entry
- **Derived balances**: balance is calculated from ledger entries (MongoDB aggregation) instead of being stored, so it can't drift out of sync
- **Idempotency keys**: retrying the same request never creates a duplicate transfer
- **Atomic operations**: transfers run inside a MongoDB session, so they fully succeed or fully roll back
- **Email notifications**: a welcome email (HTML template) on registration, plus emails on successful and failed transactions
- **System user**: sends initial funds to accounts for testing

## 🔄 Transfer Flow

Every transfer follows these 10 steps:

1. Validate request
2. Validate idempotency key
3. Check account status (both accounts must be `ACTIVE`)
4. Derive sender balance from the ledger
5. Create transaction (`PENDING`)
6. Create `DEBIT` ledger entry
7. Create `CREDIT` ledger entry
8. Mark transaction `FULFILLED`
9. Commit MongoDB session
10. Send email notification

### Transaction statuses

| Status | Meaning |
| --- | --- |
| `PENDING` | Transfer is being processed |
| `FULFILLED` | Transfer completed successfully |
| `REJECTED` | Transfer attempt failed |
| `REVERSED` | Transfer was reversed |

## 🛠️ Tech Stack

- Node.js (ES Modules)
- Express.js
- MongoDB + Mongoose
- Email service (for notifications)

## 📁 Project Structure

```
├── src/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── account.controller.js
│   │   ├── auth.controller.js
│   │   └── transaction.controller.js
│   ├── middleware/
│   │   └── auth.middleware.js
│   ├── models/
│   │   ├── account.model.js
│   │   ├── ledger.model.js
│   │   ├── transaction.model.js
│   │   └── user.model.js
│   ├── routes/
│   │   ├── account.routes.js
│   │   ├── auth.routes.js
│   │   └── transaction.routes.js
│   ├── services/
│   │   └── email.js
│   ├── templates/
│   │   └── emails/
│   │       └── registration.html
│   └── app.js
├── server.js
├── package.json
└── .env
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- MongoDB running as a **replica set** (required for transactions/sessions). A free MongoDB Atlas cluster works out of the box.

### Installation

```bash
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

# Email service
EMAIL_USER=your_email
EMAIL_PASS=your_email_password_or_app_password
```

> Update these names to match what your code actually uses.

### Run

```bash
npm run dev   # development
npm start     # production
```

## 📡 API Overview

> Update the paths below to match your routes.

### Auth

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Log in |

### Transactions

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/transactions` | Transfer money between accounts |
| POST | `/api/transactions/system/initial-funds` | Send initial funds (system user only) |

### Example: create a transaction

```json
POST /api/transactions
{
  "fromAccount": "<sender_account_id>",
  "toAccount": "<receiver_account_id>",
  "amount": 500,
  "idempotencyKey": "unique-key-123"
}
```

Use a **new unique `idempotencyKey` for each transfer**. Resending the same key returns the original result instead of transferring again.

### Example: send initial funds (system user)

```json
POST /api/transactions/system/initial-funds
{
  "toAccount": "<account_id>",
  "amount": 10000,
  "idempotencyKey": "initial-funds-001"
}
```

## 🧪 Testing with the System User

1. Register two normal users and create an account for each.
2. Log in as the **system user** and call the initial-funds endpoint to fund the first account.
3. Log in as the first user and transfer money to the second account.
4. Check the balances and your email for notifications.

## 🔒 Design Notes

- Balances are never stored; they are always computed from the ledger.
- Sender accounts are verified to belong to the authenticated user.
- Amounts must be finite numbers greater than zero.
- The system user flag (`systemUser`) is immutable and hidden from queries by default.

## 🗺️ Roadmap

- [ ] Transaction history endpoint
- [ ] Transaction reversal flow
- [ ] Rate limiting
- [ ] Unit and integration tests

## 📄 License

This project is licensed under the [MIT License](LICENSE).
