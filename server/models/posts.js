// Post Document Schema
const mongoose = require('mongoose');
let Schema = mongoose.Schema;

const PostSchema = new mongoose.Schema({
    title: {type: String, required: true, maxLength: 100},
    content: {type: String, required: true},
    linkFlairID: {type: Schema.Types.ObjectID, ref: "LinkFlair"},
    postedBy: {type: String, required: true},
    postedDate: {type: Date, required: true, default: new Date()},
    commentIDs: [{type: Schema.Types.ObjectID, ref: 'Comment'}],
    views: {type: Number, required: true, default: 0},
    upvoteCount: {type: Number, required: true, default: 0},
    downvoteCount: {type: Number, required: true, default: 0},
    upvoters: [{type: String, required: true}],
    downvoters: [{type: String, required: true}],
});
module.exports = mongoose.model('Post', PostSchema);