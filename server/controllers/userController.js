import { body, param, validationResult, query } from "express-validator";
import * as db from "../db/queries.js";

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}



const validateSearch = [
  query("search").optional().trim().isLength({ max: 50 }),
];

const validateUserId = [
  param("userId").isInt({ min: 1 }).toInt(),
];

const validateProfile = [
  body("displayName")
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage("Display name must be 50 characters or fewer"),
  body("bio")
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage("Bio must be 300 characters or fewer"),
  body("avatarUrl")
    .optional({ values: "falsy" })
    .trim()
    .isURL()
    .withMessage("Avatar must be a valid URL"),
];

const emptyToNull = (value) => (value === "" ? null : value); 
//to not break profile customisation

export const listUsers = [
  validateSearch,
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const users = await db.searchUsers(req.query.search, req.user.id);
    res.json({ users });
  },
];

export const getMe = async (req, res) => {
  const user = await db.getUserProfile(req.user.id);
  res.json({ user });
};

export const getUser = [
  validateUserId,
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const userId = parseId(req.params.userId);

    const user = await db.getUserProfile(userId,req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    res.json({ user });
  },
];

export const updateMe = [
  validateProfile,
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { displayName, bio, avatarUrl } = req.body;

    const user = await db.updateUserProfile(req.user.id, {
      displayName: emptyToNull(displayName),
      bio: emptyToNull(bio),
      avatarUrl: emptyToNull(avatarUrl),
    });

    res.json({ user});
  },
];

// FOLLOWING


export const followUser = async (req, res) => {
  const targetId = parseId(req.params.userId);
  if (!targetId) return res.status(400).json({ error: "invalid user id" });

  if (targetId === req.user.id) {
    return res.status(400).json({ error: "you can't follow yourself" });
  }

  if (!(await db.userExists(targetId))) {
    return res.status(404).json({ error: "user not found" });
  }

  await db.followUser(req.user.id, targetId);
  const followerCount = await db.countFollowers(targetId);
  res.json({ following: true, followerCount });
};


export const unfollowUser = async (req, res) => {
  const targetId = parseId(req.params.userId);
  if (!targetId) return res.status(400).json({ error: "invalid user id" });

  await db.unfollowUser(req.user.id, targetId);
  const followerCount = await db.countFollowers(targetId);
  res.json({ following: false, followerCount });
};


export const getFollowers = async (req, res) => {
  const userId = parseId(req.params.userId);
  if (!userId) return res.status(400).json({ error: "invalid user id" });
  if (!(await db.userExists(userId))) return res.status(404).json({ error: "user not found" });

  const users = await db.getFollowers(userId, req.user.id);
  res.json({ users });
};

export const getFollowing = async (req, res) => {
  const userId = parseId(req.params.userId);
  if (!userId) return res.status(400).json({ error: "invalid user id" });
  if (!(await db.userExists(userId))) return res.status(404).json({ error: "user not found" });

  const users = await db.getFollowing(userId, req.user.id);
  res.json({ users });
};