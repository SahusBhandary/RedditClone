// Post Document Schema
const mongoose = require('mongoose');
let Schema = mongoose.Schema;

const UserSchema = new mongoose.Schema(
    {
    firstName: {type: String, required: true},
    lastName: {type: String, required: true},
    email: {type: String, required: true},
    displayName: {type: String, required: true},
    password: {type: String, required: true},
    },
    { timestamps: true },
);
module.exports = mongoose.model('User', UserSchema);