import bcrypt from "bcryptjs";
import passport from "passport";
import jwt from "jsonwebtoken";
import * as db from "../db/queries.js";
import {body, validationResult, matchedData} from "express-validator";
import {withAvatar} from "../utils/avatar.js";




//validation array

const validateSignUp = [

  body("username")
    .trim()
    .isLength({ min: 3, max: 30 }).withMessage("Username must be 3–30 characters.")
    .custom(async (value) => {
      const existingUser = await db.getUserByUsername(value);
      if (existingUser) {
        throw new Error("That username is already taken.");
      }
    }),

  body("password")
    .isLength({ min: 6 }).withMessage("Password must be at least 6 characters."),

  body("confirm_password")
    .custom((value, { req }) => value === req.body.password)
    .withMessage("Passwords do not match."),
];
 
export const signUpPost =[
  validateSignUp,
  async (req, res, next) => {

    const errors = validationResult(req); 
    // collect the results from req

    if(!errors.isEmpty()) { 
      return res.status(400).json({errors: errors.array()})
    }
    try{ 
      const hashed = await bcrypt.hash(req.body.password, 10);
      const user = await db.createUser(req.body.username,hashed);
     // password is taken out in query so no need for 'safeuser'
      res.status(201).json({user});


    }
    catch(err) {
      if(err.code === "P2002") { 
        return res.status(409).json({errors: [{msg: "That username is already taken."}]});
      }
    }
    
  }

] 

export const logInPost = (req, res, next) => {
  passport.authenticate("local", { session: false }, (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      return res.status(401).json({ error: info?.message || "Incorrect username or password" });
    }

  const safeUser = withAvatar({
  id: user.id,
  username: user.username,
  displayName: user.displayName,
  avatarUrl: user.avatarUrl,
  // so that avatar visible on first login
});

    // user without password being sent
    
    const token = jwt.sign(
      { sub: user.id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );
    res.json({ token, user: safeUser });
  })(req, res, next);
};