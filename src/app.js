import express from "express";
import authRouter from "./routes/auth.routes.js";
import cookieParser from "cookie-parser";
import accountRouter from "./routes/account.routes.js";

const app = express();
app.use(express.json());
app.use(cookieParser());

/*Request that'll hit the /api/auth/ endpoint will be redirected to authRouter */
app.use("/api/auth", authRouter);

app.use("/api/accounts", accountRouter);

export default app;