const express = require('express');
const Dish = require('../models/Dish');
const auth = require('../middleware/auth');
const { upload, uploadToCloudinary, cloudinary } = require('../config/cloudinary');

const router = express.Router();

// ─── PUBLIC ROUTES ───────────────────────────────────────────

// GET /api/dishes — list all available dishes (with optional category filter)
router.get('/', async (req, res) => {
  try {
    const { category, featured } = req.query;
    const filter = { isAvailable: true };

    if (category && category !== 'All') {
      filter.category = category;
    }
    if (featured === 'true') {
      filter.isFeatured = true;
    }

    const dishes = await Dish.find(filter).sort({ category: 1, createdAt: -1 });
    res.json(dishes);
  } catch (error) {
    console.error('Error fetching dishes:', error);
    res.status(500).json({ message: 'Error fetching dishes.' });
  }
});

// GET /api/dishes/:id — single dish detail
router.get('/:id', async (req, res) => {
  try {
    const dish = await Dish.findById(req.params.id);
    if (!dish) {
      return res.status(404).json({ message: 'Dish not found.' });
    }
    res.json(dish);
  } catch (error) {
    console.error('Error fetching dish:', error);
    res.status(500).json({ message: 'Error fetching dish.' });
  }
});

// GET /api/categories — distinct categories
router.get('/meta/categories', async (req, res) => {
  try {
    const categories = await Dish.distinct('category', { isAvailable: true });
    res.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ message: 'Error fetching categories.' });
  }
});

// ─── PROTECTED ROUTES (Admin only) ──────────────────────────

// POST /api/dishes — create a new dish
router.post(
  '/',
  auth,
  upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'model', maxCount: 1 },
    { name: 'usdz', maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const { name, description, price, category, isAvailable, isFeatured } = req.body;

      const dishData = {
        name,
        description: description || '',
        price: parseFloat(price),
        category,
        isAvailable: isAvailable !== 'false',
        isFeatured: isFeatured === 'true',
      };

      // Upload image to Cloudinary
      if (req.files?.image?.[0]) {
        const imageResult = await uploadToCloudinary(req.files.image[0].buffer, {
          folder: 'aroma/images',
          transformation: [
            { width: 800, height: 800, crop: 'limit', quality: 'auto', fetch_format: 'auto' },
          ],
        });
        dishData.imageUrl = imageResult.secure_url;
        dishData.imagePublicId = imageResult.public_id;
      }

      // Upload GLB 3D model
      if (req.files?.model?.[0]) {
        const modelResult = await uploadToCloudinary(req.files.model[0].buffer, {
          folder: 'aroma/models',
          resource_type: 'raw',
        });
        dishData.modelUrl = modelResult.secure_url;
        dishData.modelPublicId = modelResult.public_id;
      }

      // Upload USDZ model (optional, for iOS)
      if (req.files?.usdz?.[0]) {
        const usdzResult = await uploadToCloudinary(req.files.usdz[0].buffer, {
          folder: 'aroma/models',
          resource_type: 'raw',
        });
        dishData.usdzUrl = usdzResult.secure_url;
        dishData.usdzPublicId = usdzResult.public_id;
      }

      const dish = await Dish.create(dishData);
      res.status(201).json(dish);
    } catch (error) {
      console.error('Error creating dish:', error);
      res.status(500).json({ message: 'Error creating dish.', error: error.message });
    }
  }
);

// PUT /api/dishes/:id — update a dish
router.put(
  '/:id',
  auth,
  upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'model', maxCount: 1 },
    { name: 'usdz', maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const dish = await Dish.findById(req.params.id);
      if (!dish) {
        return res.status(404).json({ message: 'Dish not found.' });
      }

      const { name, description, price, category, isAvailable, isFeatured } = req.body;

      if (name) dish.name = name;
      if (description !== undefined) dish.description = description;
      if (price) dish.price = parseFloat(price);
      if (category) dish.category = category;
      if (isAvailable !== undefined) dish.isAvailable = isAvailable !== 'false';
      if (isFeatured !== undefined) dish.isFeatured = isFeatured === 'true';

      // Replace image if new one uploaded
      if (req.files?.image?.[0]) {
        // Delete old image from Cloudinary
        if (dish.imagePublicId) {
          await cloudinary.uploader.destroy(dish.imagePublicId).catch(() => {});
        }
        const imageResult = await uploadToCloudinary(req.files.image[0].buffer, {
          folder: 'aroma/images',
          transformation: [
            { width: 800, height: 800, crop: 'limit', quality: 'auto', fetch_format: 'auto' },
          ],
        });
        dish.imageUrl = imageResult.secure_url;
        dish.imagePublicId = imageResult.public_id;
      }

      // Replace GLB model
      if (req.files?.model?.[0]) {
        if (dish.modelPublicId) {
          await cloudinary.uploader.destroy(dish.modelPublicId, { resource_type: 'raw' }).catch(() => {});
        }
        const modelResult = await uploadToCloudinary(req.files.model[0].buffer, {
          folder: 'aroma/models',
          resource_type: 'raw',
        });
        dish.modelUrl = modelResult.secure_url;
        dish.modelPublicId = modelResult.public_id;
      }

      // Replace USDZ model
      if (req.files?.usdz?.[0]) {
        if (dish.usdzPublicId) {
          await cloudinary.uploader.destroy(dish.usdzPublicId, { resource_type: 'raw' }).catch(() => {});
        }
        const usdzResult = await uploadToCloudinary(req.files.usdz[0].buffer, {
          folder: 'aroma/models',
          resource_type: 'raw',
        });
        dish.usdzUrl = usdzResult.secure_url;
        dish.usdzPublicId = usdzResult.public_id;
      }

      await dish.save();
      res.json(dish);
    } catch (error) {
      console.error('Error updating dish:', error);
      res.status(500).json({ message: 'Error updating dish.', error: error.message });
    }
  }
);

// DELETE /api/dishes/:id — delete a dish and cleanup Cloudinary assets
router.delete('/:id', auth, async (req, res) => {
  try {
    const dish = await Dish.findById(req.params.id);
    if (!dish) {
      return res.status(404).json({ message: 'Dish not found.' });
    }

    // Cleanup Cloudinary assets
    const cleanupPromises = [];
    if (dish.imagePublicId) {
      cleanupPromises.push(cloudinary.uploader.destroy(dish.imagePublicId).catch(() => {}));
    }
    if (dish.modelPublicId) {
      cleanupPromises.push(
        cloudinary.uploader.destroy(dish.modelPublicId, { resource_type: 'raw' }).catch(() => {})
      );
    }
    if (dish.usdzPublicId) {
      cleanupPromises.push(
        cloudinary.uploader.destroy(dish.usdzPublicId, { resource_type: 'raw' }).catch(() => {})
      );
    }
    await Promise.all(cleanupPromises);

    await Dish.findByIdAndDelete(req.params.id);
    res.json({ message: 'Dish deleted successfully.' });
  } catch (error) {
    console.error('Error deleting dish:', error);
    res.status(500).json({ message: 'Error deleting dish.' });
  }
});

// GET /api/dishes/admin/all — admin view: all dishes including unavailable
router.get('/admin/all', auth, async (req, res) => {
  try {
    const dishes = await Dish.find().sort({ createdAt: -1 });
    res.json(dishes);
  } catch (error) {
    console.error('Error fetching all dishes:', error);
    res.status(500).json({ message: 'Error fetching dishes.' });
  }
});

// ─── TRIPO AI 3D GENERATION ROUTE ─────────────────────────────

const { generate3DModel } = require('../services/tripoService');

// POST /api/dishes/generate-3d — Generate 3D model from image using Tripo AI
router.post(
  '/generate-3d',
  auth,
  upload.single('image'),
  async (req, res) => {
    try {
      const { dishId, imageUrl } = req.body;
      let imageBuffer = req.file?.buffer;
      let fileType = 'jpg';

      if (req.file?.mimetype) {
        if (req.file.mimetype.includes('png')) fileType = 'png';
        if (req.file.mimetype.includes('webp')) fileType = 'webp';
      }

      let sourceImageUrl = imageUrl;
      let targetDish = null;

      if (dishId) {
        targetDish = await Dish.findById(dishId);
        if (!targetDish) {
          return res.status(404).json({ message: 'Dish not found.' });
        }
        if (!imageBuffer && targetDish.imageUrl) {
          sourceImageUrl = targetDish.imageUrl;
        }
      }

      if (!imageBuffer && !sourceImageUrl) {
        return res.status(400).json({ message: 'Please upload an image file or provide an image URL.' });
      }

      const result = await generate3DModel({
        imageBuffer,
        imageUrl: sourceImageUrl,
        fileType,
      });

      // If dishId was provided, update the dish automatically
      if (targetDish) {
        if (targetDish.modelPublicId) {
          await cloudinary.uploader.destroy(targetDish.modelPublicId, { resource_type: 'raw' }).catch(() => {});
        }
        targetDish.modelUrl = result.modelUrl;
        targetDish.modelPublicId = result.modelPublicId;
        await targetDish.save();
        return res.json({
          message: '3D model generated and saved to dish successfully!',
          dish: targetDish,
          ...result,
        });
      }

      res.json({
        message: '3D model generated successfully!',
        ...result,
      });
    } catch (error) {
      console.error('Error generating 3D model with Tripo AI:', error);
      res.status(500).json({
        message: error.message || 'Failed to generate 3D model with Tripo AI.',
      });
    }
  }
);

module.exports = router;

