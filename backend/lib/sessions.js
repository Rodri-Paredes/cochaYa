const crypto = require('node:crypto');
const jwt = require('jsonwebtoken');
const Session = require('../models/Session');
const hash = value => crypto.createHash('sha256').update(value).digest('hex');
const token = session => jwt.sign({id: session.user, sid: session._id}, process.env.JWT_SECRET, {expiresIn: '15m'});
async function create(user) {
 const refreshToken = crypto.randomBytes(32).toString('hex');
 const session = await Session.create({user: user._id, refreshHash: hash(refreshToken), expiresAt: new Date(Date.now()+7*86400000)});
 return {_id: user._id, name: user.name, email: user.email, role: user.role, token: token(session), refreshToken};
}
module.exports = {hash, token, create};
