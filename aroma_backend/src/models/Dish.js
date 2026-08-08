const mongoose = require('mongoose');

const dishSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Dish name is required'],
      trim: true,
      maxlength: [100, 'Dish name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: ['Starters', 'Mains', 'Desserts', 'Drinks', 'Specials'],
        message: '{VALUE} is not a valid category',
      },
    },
    imageUrl: {
      type: String,
      default: '',
    },
    imagePublicId: {
      type: String,
      default: '',
    },
    modelUrl: {
      type: String,
      default: '',
    },
    modelPublicId: {
      type: String,
      default: '',
    },
    usdzUrl: {
      type: String,
      default: '',
    },
    usdzPublicId: {
      type: String,
      default: '',
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Index for common queries
dishSchema.index({ category: 1, isAvailable: 1 });
dishSchema.index({ isFeatured: 1 });

module.exports = mongoose.model('Dish', dishSchema);
