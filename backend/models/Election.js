const mongoose = require("../db");

const ElectionSchema = new mongoose.Schema({
    running: Boolean
});

module.exports = mongoose.model("Election", ElectionSchema);