const express = require("express");
const router = express.Router();
const Candidate = require("../models/Candidate"); 

router.get("/", async (req, res) => {
    let data = await Candidate.find();
    res.json(data);
});

router.post("/", async (req, res) => {
    let candidate = new Candidate(req.body);
    await candidate.save();
    res.json({ msg: "Candidate added" });
});

router.delete("/:id", async (req, res) => {
    await Candidate.findByIdAndDelete(req.params.id);
    res.json({ msg: "Deleted" });
});

module.exports = router;