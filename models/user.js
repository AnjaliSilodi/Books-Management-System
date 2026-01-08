const mongoose = require("mongoose");
const {userDb} = require("../db/conn");

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
    },
    role: {
        type: String,
        required: true
    }
});

const User = userDb.model('User', userSchema);

module.exports = User;