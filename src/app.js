import express from "express";
import authRouter from "./routes/auth.routes.js";
import cookieParser from "cookie-parser";

const app = express();
app.use(express.json());
app.use(cookieParser());

/*Request that'll hit the /api/auth/ endpoint will be redirected to authRouter */
app.use("/api/auth", authRouter)

export default app;