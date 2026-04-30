const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");

router.post("/register", async (req, res) => {
    const { voterId, username, password, mobile } = req.body;

    let exist = await User.findOne({ voterId });
    if(exist) return res.json({ msg: "Voter already exists" });

    const hash = await bcrypt.hash(password, 10);

    const user = new User({
        voterId,
        username,
        password: hash,
        mobile
    });

    await user.save();

    res.json({ msg: "Registered successfully" });
});

router.post("/login", async (req, res) => {
    const { username, password } = req.body;

    let user = await User.findOne({ username });
    if(!user) return res.json({ msg: "Invalid user" });

    let match = await bcrypt.compare(password, user.password);
    if(!match) return res.json({ msg: "Wrong password" });

    res.json({ msg: "Success", user });
});

module.exports = router;