import { Router } from "express";
import * as postController from "../controllers/postController.js";
import  requireAuth  from "../middleware/auth.js";

const postRouter = Router();

postRouter.use(requireAuth); 
//Authenticate with JWT on every route here. need to be logged in to do anything, even view.


postRouter.get("/", postController.getAllPosts); // a route to get all posts
postRouter.get("/:postId", postController.getPost); // individual post and it's related comments below



postRouter.post("/create", postController.createPost); 
postRouter.put("/:postId",  postController.updatePost); // for edit form
postRouter.delete("/:postId", postController.deletePost);


//comments

postRouter.post("/:postId/comments", postController.createComment);
postRouter.delete("/:postId/comments/:commentId", postController.deleteComment);

postRouter.post("/:postId/like", postController.likePost);
postRouter.delete("/:postId/like", postController.unlikePost);


export default postRouter;


