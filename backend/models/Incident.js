const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema(
  {
    demoPublic: {type: Boolean, default: false},
    notificationsPending: {type:Boolean,default:true},
    operationKey: { type: String },
    closedAt: Date,
    duplicateOf: { type: mongoose.Schema.Types.ObjectId, ref: 'Incident' },
    location: { type: { type: String, enum: ['Point'], default: 'Point' }, coordinates: [Number] },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'resolved', 'closed', 'rejected', 'duplicate'],
      default: 'pending',
    },
    latitude: {
      type: Number, required: true, min: -90, max: 90,
    },
    longitude: {
      type: Number, required: true, min: -180, max: 180,
    },
    images: {
      type: [String],
      default: [],
    },
    image: {
      type: String,
      default: '',
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    categoryName: String,
    assignedTeam: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    history: [{
      previousStatus: String,
      event: String,
      team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
      previousTeam: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
      teamMembers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      previousAssignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      status: { type: String, enum: ['pending', 'in_progress', 'resolved', 'closed', 'rejected', 'duplicate'] },
      note: { type: String, trim: true },
      evidence: { type: [String], default: [] },
      changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      changedAt: { type: Date, default: Date.now },
    }],
  },
  { timestamps: true, optimisticConcurrency: true }
);

incidentSchema.index({notificationsPending:1});
incidentSchema.index({reportedBy:1,createdAt:-1});
incidentSchema.index({assignedTo:1,createdAt:-1});
incidentSchema.index({status:1,category:1,createdAt:-1});
incidentSchema.index({ location: '2dsphere' });
incidentSchema.index({ reportedBy: 1, operationKey: 1 }, { unique: true, partialFilterExpression: { operationKey: { $type: 'string' } } });
module.exports = mongoose.model('Incident', incidentSchema);
