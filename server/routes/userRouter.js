import { Router } from "express";
import * as userController from "../controllers/userController.js";
import  requireAuth from "../middleware/auth.js";

const userRouter = Router();

userRouter.use(requireAuth);

userRouter.get("/", userController.listUsers);

userRouter.get("/me", userController.getMe);

userRouter.patch("/me", userController.updateMe);
userRouter.get("/:userId", userController.getUser);

userRouter.post("/:userId/follow", userController.followUser);
userRouter.delete("/:userId/follow", userController.unfollowUser);
userRouter.get("/:userId/followers", userController.getFollowers);
userRouter.get("/:userId/following", userController.getFollowing);

export default userRouter;