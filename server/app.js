import "dotenv/config";
import express from "express";
import passport from "passport";
import cors from "cors";
import "./config/passport.js";

import authRouter from "./routes/authRouter.js"

const app = express();


app.use(cors());
// {origin: process.env.CLIENT_URL}
// leave as any for testing
app.use(express.json());
app.use(passport.initialize());

app.use("/auth", authRouter);

const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => console.log(`final-project server API listening on port ${PORT}`));