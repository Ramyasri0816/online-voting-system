const express = require("express");
const router = express.Router();
const Election = require("../models/Election");

router.get("/", async (req,res)=>{
    let e = await Election.findOne();
    res.json(e);
});

router.post("/start", async (req,res)=>{
    await Election.deleteMany({});
    await new Election({running:true}).save();
    res.json({msg:"Election started"});
});

router.post("/stop", async (req,res)=>{
    await Election.updateMany({}, {running:false});
    res.json({msg:"Election stopped"});
});

module.exports = router;