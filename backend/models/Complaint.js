const mongoose = require('mongoose');

/**
 * Complaint Schema
 * Stores all complaint data including AI analysis results
 */
const ComplaintSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    title: {
      type: String,
      required: [true, 'Complaint title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
    },
    description: {
      type: String,
      required: [true, 'Complaint description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'Water Supply',
        'Electricity',
        'Roads & Infrastructure',
        'Garbage & Sanitation',
        'Public Safety',
        'Healthcare',
        'Education',
        'Transportation',
        'Other',
      ],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Resolved', 'Rejected'],
      default: 'Pending',
    },
    // AI Analysis fields
    aiAnalysis: {
      priority: {
        type: String,
        enum: ['Low', 'Medium', 'High', 'Critical'],
        default: null,
      },
      department: { type: String, default: null },
      summary: { type: String, default: null },
      autoResponse: { type: String, default: null },
      analyzedAt: { type: Date, default: null },
    },
    // Reference to user who submitted (if authenticated)
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
  }
);

// Index for faster location-based searches
ComplaintSchema.index({ location: 'text', title: 'text' });
ComplaintSchema.index({ category: 1, status: 1 });

module.exports = mongoose.model('Complaint', ComplaintSchema);
