// Comment Document Schema
const mongoose = require('mongoose');
let Schema = mongoose.Schema;

const CommentSchema = new mongoose.Schema({
    content: {type: String, required: true, maxLength: 500},
    commentIDs: [{type: Schema.Types.ObjectID, ref: 'Comment'}],
    commentedBy: {type: String, required: true},
    commentedDate: {type: Date, required: true, default: new Date()},
});
module.exports = mongoose.model('Comment', CommentSchema);