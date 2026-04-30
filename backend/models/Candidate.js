const mongoose = require("../db");

const CandidateSchema = new mongoose.Schema({
    name: String,
    party: String,
    motto: String,
    schemes: String,
    benefits: String,
    votes: { type: Number, default: 0 }
});

module.exports = mongoose.model("Candidate", CandidateSchema);