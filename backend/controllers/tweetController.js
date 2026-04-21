import Tweet from "../models/Tweet.js";
import User from "../models/User.js";

export const createTweet = async (req, res) => {
  try {
    const tweet = await Tweet.create({ user: req.user, text: req.body.text });
    res.status(201).json(tweet);
  } catch (error) { res.status(500).json({ error: error.message }); }
};

export const getTweets = async (req, res) => {
  try {
    const tweets = await Tweet.find()
      .populate("user", "name email") 
      .sort({ createdAt: -1 }); 
    res.json(tweets);
  } catch (error) { res.status(500).json({ error: error.message }); }
};

export const updateTweet = async (req, res) => {
  try {
    const tweet = await Tweet.findById(req.params.id);
    if (!tweet) return res.status(404).json({ message: "Tweet not found" });
  
    if (tweet.user.toString() !== req.user) return res.status(401).json({ message: "Not authorized to edit this tweet" });
    
    tweet.text = req.body.text;
    await tweet.save();
    res.json(tweet);
  } catch (error) { res.status(500).json({ error: error.message }); }
};

export const deleteTweet = async (req, res) => {
  try {
    const tweet = await Tweet.findById(req.params.id);
    if (!tweet) return res.status(404).json({ message: "Tweet not found" });
    
    if (tweet.user.toString() !== req.user) return res.status(401).json({ message: "Not authorized to delete this tweet" });
    
    await tweet.deleteOne();
    res.json({ message: "Tweet deleted" });
  } catch (error) { res.status(500).json({ error: error.message }); }
};

export const updateProfile = async (req, res) => {
  try {
    const { name, bio } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.user, 
      { name, bio },
      { new: true, runValidators: true }
    ).select("-password");
    
    res.json(user);
  } catch (error) { 
    res.status(500).json({ error: error.message }); 
  }
};