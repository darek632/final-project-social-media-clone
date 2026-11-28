import "dotenv/config";
import express from "express";
import passport from "passport";
import cors from "cors";
import "./config/passport.js";

import authRouter from "./routes/authRouter.js";
import postRouter from "./routes/postRouter.js";
import userRouter from "./routes/userRouter.js";


const app = express();


app.use(cors({origin: process.env.CLIENT_URL}));
// {origin: process.env.CLIENT_URL}
// leave as any for testing
app.use(express.json());
app.use(passport.initialize());

app.use("/auth", authRouter);
app.use("/posts", postRouter);
app.use("/users", userRouter);


const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => console.log(`final-project server API listening on port ${PORT}`));