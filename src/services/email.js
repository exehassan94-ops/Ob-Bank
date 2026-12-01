import "dotenv/config";
import nodemailer from "nodemailer";
import { readFile } from "node:fs/promises";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    type: "OAuth2",
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

// Verify the connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.error("Error connecting to email server:", error);
  } else {
    console.log("Email server is ready to send messages");
  }
});

// Function to send email
const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"Ob Bank" <${process.env.EMAIL_USER}>`, // sender address
      to, // list of receivers
      subject, // Subject line
      text, // plain text body
      html, // html body
    });

    console.log("Message sent: %s", info.messageId);
    console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error("Error sending email:", error);
  }
};
/*
async function sendRegistrationEmail(userEmail, name) {
  const subject = "Welcome to Ob Bank!";

  const text = `Hello ${name},

Thank you for choosing Ob Bank! Your account registration was successful.

We're glad to have you with us. You can now access your banking services and manage your account securely.

Regards,
Team Ob Bank`;

  const html = `
    <h2>Welcome to Ob Bank, ${name}!</h2>
    <p>Thank you for registering with Ob Bank.</p>
    <p>Your account has been successfully created.</p>
    <p>You can now log in and start exploring your banking services.</p>
    <p>We appreciate your trust in Ob Bank.</p>
    <br>
    <p>Regards,</p>
    <strong>Team Ob Bank</strong>
`;

  await sendEmail(userEmail, subject, text, html);
}*/

const registrationTemplate = await readFile(
  new URL("../templates/emails/registration.html", import.meta.url),
  "utf-8",
);
const transactionTemplate = await readFile(
  new URL("../templates/emails/transaction.html", import.meta.url),
  "utf-8",
);
const transactionFailedTemplate = await readFile(
  new URL("../templates/emails/transaction-failed.html", import.meta.url),
  "utf-8",
);

async function sendRegistrationEmail(userEmail, name) {
  const subject = "Welcome to Ob Bank!";

  const html = registrationTemplate
    .replaceAll("{{name}}", escapeHtml(name))
    .replaceAll("{{year}}", String(new Date().getFullYear()));

  const text = `Hello ${name},

Your Ob Bank account has been successfully created.

Thank you for choosing Ob Bank.

Regards,
Team Ob Bank`;

  await sendEmail(userEmail, subject, text, html);
}
async function sendTransactionEmail(userEmail, name, amount, toAccount) {
  const subject = "Transaction Successful!";

  const date = new Date().toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const html = transactionTemplate
    .replaceAll("{{name}}", escapeHtml(name))
    .replaceAll("{{amount}}", escapeHtml(amount))
    .replaceAll("{{toAccount}}", escapeHtml(toAccount))
    .replaceAll("{{date}}", escapeHtml(date))
    .replaceAll("{{year}}", String(new Date().getFullYear()));

  const text = `Hello ${name},

Your transaction of ₹${amount} to account ${toAccount} was successful.

If you did not make this transaction, please contact Ob Bank support immediately.

Regards,
Team Ob Bank`;

  await sendEmail(userEmail, subject, text, html);
}
async function sendTransactionFailedEmail(
  userEmail,
  name,
  amount,
  toAccount,
  reason,
) {
  const subject = "Transaction Failed";

  const date = new Date().toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const html = transactionFailedTemplate
    .replaceAll("{{name}}", escapeHtml(name))
    .replaceAll("{{amount}}", escapeHtml(amount))
    .replaceAll("{{toAccount}}", escapeHtml(toAccount))
    .replaceAll("{{reason}}", escapeHtml(reason))
    .replaceAll("{{date}}", escapeHtml(date))
    .replaceAll("{{year}}", String(new Date().getFullYear()));

  const text = `Hello ${name},

Your transaction of $${amount} to account ${toAccount} could not be completed.

Reason: ${reason}

No money has been deducted from your account. If you did not attempt this transaction, please contact Ob Bank support immediately.

Regards,
Team Ob Bank`;

  await sendEmail(userEmail, subject, text, html);
}
function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );
}
export default {
  sendRegistrationEmail,
  sendTransactionEmail,
  sendTransactionFailedEmail,
};
