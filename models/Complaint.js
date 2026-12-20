const mongoose = require('mongoose');

const CATEGORIES = ['Classroom', 'Laboratory', 'Furniture', 'Electricity', 'Internet'];
const STATUSES = ['Pending', 'In Progress', 'Resolved'];

const complaintSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  category: { type: String, enum: CATEGORIES, required: true },
  location: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true, maxlength: 1000 },
  status: { type: String, enum: STATUSES, default: 'Pending' },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Complaint', complaintSchema);
module.exports.CATEGORIES = CATEGORIES;
module.exports.STATUSES = STATUSES;
