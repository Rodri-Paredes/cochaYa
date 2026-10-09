const mongoose = require('mongoose');
module.exports = mongoose.models.Category || mongoose.model('Category', new mongoose.Schema({
  code: { type: String, required: true, unique: true, immutable: true, match: /^[a-z][a-z0-9_]{1,39}$/ },
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  active: { type: Boolean, default: true },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true, optimisticConcurrency: true }));
