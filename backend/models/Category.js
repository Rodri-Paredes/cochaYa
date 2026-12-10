const mongoose = require('mongoose');
const {ICONS,COLORS,defaults}=require('../lib/categoryVisuals.cjs');
module.exports = mongoose.models.Category || mongoose.model('Category', new mongoose.Schema({
  code: { type: String, required: true, unique: true, immutable: true, match: /^[a-z][a-z0-9_]{1,39}$/ },
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  icon: {type:String,enum:ICONS,default:function(){return defaults(this.code).icon;}},
  color: {type:String,enum:COLORS,default:function(){return defaults(this.code).color;}},
  active: { type: Boolean, default: true },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true, optimisticConcurrency: true }));
