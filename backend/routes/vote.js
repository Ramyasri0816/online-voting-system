const express = require("express");
const router = express.Router();

const Candidate = require("../models/Candidate");
const User = require("../models/User");
const Election = require("../models/Election");

router.post("/", async (req, res) => {

    const { userId, candidateId } = req.body;

    let election = await Election.findOne();
    if(!election || !election.running){
        return res.json({ msg: "Election not active" });
    }

    let user = await User.findById(userId);

    if(user.voted){
        return res.json({ msg: "Already voted" });
    }

    await Candidate.findByIdAndUpdate(candidateId,{
        $inc:{votes:1}
    });

    user.voted = true;
    await user.save();

    res.json({ msg: "Vote successful" });
});

module.exports = router;