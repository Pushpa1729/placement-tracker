const mongoose = require('mongoose');
const { STATUSES } = require('../utils/constants');

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: { type: String, required: true, trim: true, maxlength: 80 },
    role: { type: String, required: true, trim: true, maxlength: 80 },
    status: { type: String, enum: STATUSES, default: 'Wishlist' },
    deadline: { type: Date, default: null },  // last date to apply
    remindOn: { type: Date, default: null },  // custom reminder (test date, follow-up...)
    packageLpa: { type: Number, min: 0, default: null },
    link: { type: String, trim: true, default: '' },
    notes: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Application', applicationSchema);
