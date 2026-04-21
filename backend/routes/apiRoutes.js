import express from "express";
import { createTweet, getTweets, updateTweet, deleteTweet, updateProfile } from "../controllers/tweetController.js";
import authMiddleware from "../middleware/authMiddleware.js"; 

const router = express.Router();

router.get("/tweets", getTweets);

router.post("/tweets", authMiddleware, createTweet);
router.put("/tweets/:id", authMiddleware, updateTweet);
router.delete("/tweets/:id", authMiddleware, deleteTweet);

router.put("/profile", authMiddleware, updateProfile);

export default router;