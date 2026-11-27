import {prisma} from "./prisma.js"



const authorName = { select: { username: true } };

// sign up and log in
export async function getUserByUsername(username) { 
    return prisma.user.findUnique({where: {username}});
    //log in 
    // what the user types

}

export async function getUserById(id) { 
    return prisma.user.findUnique({
        where: {id},
        select: {id: true,username: true} // don't send back the password even if hashed

        //log in, assing logged in user to req.user on every request
        // part of JWT

    });
}


export async function createUser(username, password) {
    return prisma.user.create({
        data: {username, password},
        select: {id: true, username: true},
    });
    // sign up 
}

// posts and comments

export async function getAllPosts(limit) { 
    return prisma.post.findMany({
        orderBy: {createdAt: "desc"},
        take: limit,
        include: {
            author: {select: {id: true, username: true}},
            _count: {select: {comments: true, likes: true}}
        },  

    });

}
export async function getPostById(postId) {
  return prisma.post.findUnique({
    where: { id: postId },
    include: {
      author: {select: {username: true, id: true}},
      comments: {
        orderBy: { createdAt: "asc" },
        include: { author: authorName },
      },
    },
  });
}

export async function createPost(authorId, title, content) {
  return prisma.post.create({
    data: { title, content, authorId },
  });
}

export async function editPost(postId,title,content) { 
   return prisma.post.update({
    where: { id: postId },
    data: { title, content },
  }); 

}


export async function deletePost(postId) { 
    return prisma.post.delete({
        where: {id:postId},
    });

}

export async function getAllComments(postId) {
  return prisma.comment.findMany({
    where: { postId },
    orderBy: { createdAt: "asc" },
    include: { author: authorName },
  });
}

export async function createComment(postId, authorId, content) {
  return prisma.comment.create({
    data: { content, postId, authorId },
    include: { author: authorName },
  });
}

export async function getCommentById(commentId) {
  return prisma.comment.findUnique({ where: { id: commentId } });
}

export async function deleteComment(commentId) {
  return prisma.comment.delete({
    where: { id: commentId },
  });
}

