// Community Document Schema
const mongoose = require('mongoose');
let Schema = mongoose.Schema;

const CommunitySchema = new mongoose.Schema({
    name: {type: String, required: true, maxLength: 100},
    description: {type: String, required: true, maxLength: 500},
    postIDs: [{type: Schema.Types.ObjectID, ref: 'Post'}],
    startDate: {type: Date, required: true, default: new Date()},
    members: {type: [String], required: true},
    memberCount: {type: Number},
    createdBy: {type: String, required: true}
});
module.exports = mongoose.model('Community', CommunitySchema);
