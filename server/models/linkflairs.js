// LinkFlair Document Schema
const mongoose = require('mongoose');

const LinkFlairSchema = new mongoose.Schema({
    content: {type: String, required: true, maxLength: 30}
});
module.exports = mongoose.model('LinkFlair', LinkFlairSchema);