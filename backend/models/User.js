const mongoose = require("../db");

const UserSchema = new mongoose.Schema({
    voterId: String,
    username: String,
    password: String,
    mobile: String,
    role: { type: String, default: "voter" },
    voted: { type: Boolean, default: false }
});

module.exports = mongoose.model("User", UserSchema);