import{body, validationResult}  from "express-validator";
import * as db from "../db/queries.js";


// validation

const validatePost = [
  body("title")
    .trim()
    .notEmpty().withMessage("Title is required")
    .isLength({ max: 200 }).withMessage("Title must be 200 characters or fewer"),
  body("content")
    .trim()
    .notEmpty().withMessage("Content is required")
    .isLength({max: 10000}).withMessage("Post must not exceed 100000 characters"),
]

const validateComment = [
  body("content")
    .trim()
    .notEmpty().withMessage("Comment cannot be empty")
    .isLength({ max: 1000 }).withMessage("Comment must be 1000 characters or fewer"),
];

function parseLimit(value) {
  if (value === undefined) return undefined;
  const limit = Number(value);
  return Number.isInteger(limit) && limit > 0 ? limit : undefined;

  // covers for more than just NaN from doing number() on undefined.
  // if limit is undefined in prisma it will get all entries, rather than error.

}

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
}

export const getAllPosts = async (req,res) => { 
    const limit = parseLimit(req.query.limit);
    const posts = await db.getAllPosts(limit, req.user.id);

    res.json({posts});
}

export const getPost = async (req, res) => {
  const postId = parseId(req.params.postId);
  if (!postId) return res.status(400).json({ error: "Invalid post id" });
 
  const post = await db.getPostById(postId,req.user.id);
  if (!post) return res.status(404).json({ error: "Post not found" });
 
  res.json({post});
}

export const createPost = [
    validatePost,
    handleValidation,
    async (req,res) => { 

    const {title, content } = req.body;
    const post = await db.createPost(req.user.id, title,content);

    res.status(201).json({post});
}
]

export const updatePost = [
    validatePost,
    handleValidation,
    async (req,res) => { 
        const postId = parseId(req.params.postId);
        if(!postId) return res.status(400).json({error: "invalid post id"});

        const post = await db.getPostById(postId);
        if(!post) return res.status(404).json({error: "post not found"});

        
        if (post.authorId !== req.user.id) {
            return res.status(403).json({error: "you can only edit your own posts"});
        }

        const {title, content } = req.body;
        const updated = await db.editPost(postId, title, content);

        
        res.json({post: updated});
    },
];

export const deletePost =  async (req, res) => {
  const postId = parseId(req.params.postId);
  if (!postId) return res.status(400).json({ error: "Invalid post id" });

    const post = await db.getPostById(postId);
    if(!post) return res.status(404).json({error: "post not found"});
   
    if (post.authorId !== req.user.id) {
            return res.status(403).json({error: "you can only delete your own posts"});
    }

    
  await db.deletePost(postId);
  res.status(204).end(); // 204 = success, nothing to send back
}

// comments

export const createComment = [
  validateComment,
  handleValidation,
  async (req, res) => {
    const postId = parseId(req.params.postId);
    if (!postId) return res.status(400).json({ error: "Invalid post id" });
 
    // Only allow comments on posts that exist and are published
    const post = await db.getPostById(postId);
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }
 
    const comment = await db.createComment(postId, req.user.id, req.body.content);
    res.status(201).json({comment});
  },
];

// DELETE /posts/:postId/comments/:commentId
export const deleteComment =  async (req, res) => {

  // need to check if userId matches the author of comment so you can only delete your own.

  const postId = parseId(req.params.postId); 
  const commentId = parseId(req.params.commentId);


  if (!commentId || !postId) return res.status(400).json({ error: "Invalid id" });

  const comment = await db.getCommentById(commentId);
  if(!comment || comment.postId !== postId) {
    return res.status(404).json({error: "comment not found"});
  }

  const isOwner = comment.authorId === req.user.id;

  //only passes if is not an owner of comment and is not an author, which is the only case when you can't delete comments. 
  // if author AND OWNER YOU CAN
  // if OWNER (of comment) YOU CAN
  // if NOT OWNER BUT AUTHOR YOU CAN 
  // if NOT OWNER AND NOT AUTHOR YOU CANNOT
  if (!isOwner) {
    return res.status(403).json({error: "You can only delete your own comments"});
  }
 
  await db.deleteComment(commentId);
  res.status(204).end();
}


export const likePost = async (req, res) => {
  const postId = parseId(req.params.postId);
  if (!postId) return res.status(400).json({ error: "invalid post id" });

  const post = await db.getPostById(postId);
  if (!post) return res.status(404).json({ error: "post not found" });

  await db.likePost(req.user.id, postId);
  const likeCount = await db.countLikes(postId);
  res.json({ liked: true, likeCount });
  // display new like count immediately
};

export const unlikePost = async (req, res) => {
  const postId = parseId(req.params.postId);
  if (!postId) return res.status(400).json({ error: "invalid post id" });

  await db.unlikePost(req.user.id, postId);
  const likeCount = await db.countLikes(postId);
  res.json({ liked: false, likeCount });
};



