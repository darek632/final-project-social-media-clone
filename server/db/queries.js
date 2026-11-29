import {prisma} from "./prisma.js"
import {gravatarUrl,withAvatar} from "../utils/avatar.js"


//helper for post and comment column selection
const authorName = {
  select: { id: true, username: true, displayName: true, avatarUrl: true },
};

// helper for user profile column selections
const publicUserFields = {
  id: true,
  username: true,
  displayName: true,
  bio: true,
  avatarUrl: true,
};

// check if id included in follower list and add to array or empty if not.
function viewerFollowSelect(viewerId) {
  return viewerId
    ? { where: { followerId: viewerId }, select: { followerId: true } }
    : false;
}

// turn that array into followedByMe, and add the avatar
function toListUser({ followers = [], ...user }) {
  return withAvatar({ ...user, followedByMe: followers.length > 0 });
}


// SIGN UP AND LOG IN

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

// POSTS AND COMMENTS

export async function getAllPosts(limit,userId) { 
    const posts = await prisma.post.findMany({
        orderBy: {createdAt: "desc"},
        take: limit,
        include: {
            author: {select: {id: true, username: true}},
            _count: {select: {comments: true, likes: true}},
            likes: {where: {userId}, select: {userId: true}},
        },

    });

    return posts.map(({likes=[],author, ...post}) => ({
        ...post,
        author: withAvatar(author),
        likedByMe: likes.length > 0,
        // quick check if like button will show up as already liked or not
        })
    )

}
export async function getPostById(postId, userId) {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    include: {
      author: {select: {username: true, id: true}},
      _count: {select: {comments: true, likes: true}},
      likes: userId ? {where: {userId}, select: {userId: true}} : false,
      comments: {
        orderBy: { createdAt: "asc" },
        include: {author: authorName },
      },
    },
  });

  if (!post) return null;

  const {likes=[],author,comments, ...rest} = post;
  return {
    ...rest,
    author: withAvatar(author),
    comments: comments.map((comment)=> ({...comment,author: withAvatar(comment.author)})),
    likedByMe: likes.length > 0,
  };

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
  const comment = await prisma.comment.create({
    data: { content, postId, authorId },
    include: { author: authorName },
  });

  console.log("comment.author:", comment.author);

  return {...comment, author: withAvatar(comment.author)}
}

export async function getCommentById(commentId) {
  return prisma.comment.findUnique({ where: { id: commentId } });
}

export async function deleteComment(commentId) {
  return prisma.comment.delete({
    where: { id: commentId },
  });
}

export async function likePost(userId, postId) {
  return prisma.like.upsert({
    where: { userId_postId: { userId, postId } },
    update: {},                 // already liked do nothing
    create: { userId, postId }, // not liked  create it
  });
}

export async function unlikePost(userId, postId) {
  return prisma.like.deleteMany({ where: { userId, postId } });

}

export async function countLikes(postId) {
  return prisma.like.count({ where: { postId } });
}


// USER 

export async function searchUsers(search, viewerId) {
  const users = await prisma.user.findMany({
    where: {
      id: { not: viewerId },
      ...(search && {
        OR: [
          { username: { contains: search, mode: "insensitive" } },
          { displayName: { contains: search, mode: "insensitive" } },
        ],
      }),
    },
    select: {...publicUserFields, followers: viewerFollowSelect(viewerId) },
    orderBy: { username: "asc" },
    take: 50,
  });

  return users.map(toListUser)
}

export async function getUserProfile(id,viewerId) {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      ...publicUserFields,
      createdAt: true,
      _count: {select: {followers: true,following: true}},
      followers: viewerId ? {where: {followerId: viewerId},select: {followerId: true}} : false,
       posts: {
        orderBy: {createdAt: "desc"},
        select: {
          id: true,
          title: true,
          content: true,
          createdAt: true,
          _count: { select: { comments: true, likes: true } },
          likes: viewerId ? {where: {userId: viewerId},select: {userId: true}} : false,
        }
       },
    }
   
  });

  if (!user) return null;

  const {followers=[], posts, ...rest} = user;
  
  return withAvatar({
    ...rest,
    followedByMe: followers.length > 0,
    posts: posts.map(({likes=[], author, ...post}) => ({
      ...post,
      author: withAvatar(author),
      likedByMe : likes.length > 0,
    }))
  });
}


export async function updateUserProfile(id, data) {
  const user = await prisma.user.update({
    where: { id },
    data,
    select: publicUserFields,
  });

  return withAvatar(user);
}


// FOLLOW

export async function followUser(followerId, followingId) {
  return prisma.follow.upsert({
    where: { followerId_followingId: { followerId, followingId } },
    update: {},
    create: { followerId, followingId },
  });
}

export async function unfollowUser(followerId, followingId) {
  return prisma.follow.deleteMany({ where: { followerId, followingId } });
}

export async function countFollowers(userId) {
  return prisma.follow.count({ where: { followingId: userId } });
}

export async function getFollowers(userId, viewerId) {
  const rows = await prisma.follow.findMany({
    where: { followingId: userId },          // rows where this user is followed
    orderBy: { createdAt: "desc" },
    select: { follower: { select: {...publicUserFields, followers: viewerFollowSelect(viewerId)} } },
  });
  return rows.map((r) => toListUser(r.follower));
}

export async function getFollowing(userId, viewerId) {
  const rows = await prisma.follow.findMany({
    where: { followerId: userId },           // rows where this user follows someone
    orderBy: { createdAt: "desc" },
    select: { following: { select: {...publicUserFields, followers: viewerFollowSelect(viewerId)} } },
  });
  return rows.map((r) => toListUser(r.following));
}

export async function userExists(id) {
  const user = await prisma.user.findUnique({ where: { id }, select: { id: true } });
  return !!user;
}