const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  slug: { type: String, required: true, unique: true },
  type: {
    type: String,
    enum: ['news', 'general'],
    default: 'news'
  }
}, { timestamps: true });

module.exports = mongoose.model('Category', categorySchema);
