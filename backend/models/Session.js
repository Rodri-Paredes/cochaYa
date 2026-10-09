const mongoose = require('mongoose');
const schema = new mongoose.Schema({ user: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true}, refreshHash: {type: String, required: true, unique: true}, expiresAt: {type: Date, required: true}, revoked: {type: Boolean, default: false} }, {timestamps: true});
schema.index({expiresAt: 1}, {expireAfterSeconds: 0});
module.exports = mongoose.model('Session', schema);
