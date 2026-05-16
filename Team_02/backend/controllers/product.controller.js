const Product = require('../models/Product');
const fs = require('fs/promises');
const path = require('path');

const PRODUCT_FIELDS = ['name', 'description', 'price', 'category', 'image', 'rating', 'isAvailable', 'availability', 'tag'];

const cleanProductPayload = (body) => {
  const payload = {};

  PRODUCT_FIELDS.forEach((field) => {
    if (body[field] !== undefined) payload[field] = body[field];
  });

  ['name', 'description', 'category', 'image', 'tag'].forEach((field) => {
    if (payload[field] !== undefined) payload[field] = String(payload[field]).trim();
  });

  if (payload.price !== undefined) payload.price = Number(payload.price);
  if (payload.rating !== undefined) payload.rating = Number(payload.rating);
  if (payload.availability !== undefined && payload.isAvailable === undefined) {
    payload.isAvailable = payload.availability;
  }
  delete payload.availability;
  if (payload.isAvailable !== undefined) {
    payload.isAvailable = payload.isAvailable === true || payload.isAvailable === 'true';
  }

  return payload;
};

const validateProductPayload = (payload, partial = false) => {
  const requiredFields = ['name', 'description', 'price', 'category', 'image'];

  if (!partial) {
    requiredFields.forEach((field) => {
      if (payload[field] === undefined || payload[field] === '') {
        throw new Error(`${field} is required`);
      }
    });
  }

  if (payload.price !== undefined && (!Number.isFinite(payload.price) || payload.price <= 0)) {
    throw new Error('Product price must be greater than 0');
  }

  if (payload.rating !== undefined && (!Number.isFinite(payload.rating) || payload.rating < 0 || payload.rating > 5)) {
    throw new Error('Product rating must be between 0 and 5');
  }
};

const getSortOption = (sort) => {
  if (sort === 'price' || sort === 'priceLow') return { price: 1 };
  if (sort === '-price' || sort === 'priceHigh') return { price: -1 };
  if (sort === 'rating' || sort === 'ratingHigh' || sort === '-rating') return { rating: -1 };
  return { createdAt: -1 };
};

const getProducts = async (req, res, next) => {
  try {
    const { search, category, sort, available } = req.query;
    const filter = {};

    if (search) {
      const pattern = new RegExp(search, 'i');
      filter.$or = [
        { name: pattern },
        { description: pattern },
        { category: pattern }
      ];
    }

    if (category && category !== 'all') {
      filter.category = category;
    }

    if (available === 'true') filter.isAvailable = true;
    if (available === 'false') filter.isAvailable = false;

    const products = await Product.find(filter).sort(getSortOption(sort));
    res.json({ count: products.length, products });
  } catch (error) {
    next(error);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    res.json({ product });
  } catch (error) {
    next(error);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const payload = cleanProductPayload(req.body);
    validateProductPayload(payload);

    const product = await Product.create(payload);
    res.status(201).json({ message: 'Product created successfully', product });
  } catch (error) {
    if (!res.statusCode || res.statusCode === 200) res.status(400);
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const payload = cleanProductPayload(req.body);
    validateProductPayload(payload, true);

    const product = await Product.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true
    });

    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    res.json({ message: 'Product updated successfully', product });
  } catch (error) {
    if (!res.statusCode || res.statusCode === 200) res.status(400);
    next(error);
  }
};

const updateProductAvailability = async (req, res, next) => {
  try {
    if (req.body.isAvailable === undefined) {
      res.status(400);
      throw new Error('isAvailable is required');
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isAvailable: req.body.isAvailable === true || req.body.isAvailable === 'true' },
      { new: true, runValidators: true }
    );

    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    res.json({ message: 'Product availability updated successfully', product });
  } catch (error) {
    next(error);
  }
};

const uploadProductImage = async (req, res, next) => {
  try {
    const { imageData, fileName } = req.body;
    const match = String(imageData || '').match(/^data:(image\/(?:png|jpe?g|webp|gif));base64,(.+)$/);

    if (!match) {
      res.status(400);
      throw new Error('A valid base64 image is required');
    }

    const extension = match[1].split('/')[1].replace('jpeg', 'jpg');
    const safeBaseName = path
      .basename(fileName || 'product')
      .replace(/\.[^.]+$/, '')
      .replace(/[^a-z0-9_-]/gi, '-')
      .toLowerCase()
      .slice(0, 60) || 'product';
    const storedName = `${Date.now()}-${safeBaseName}.${extension}`;
    const uploadDir = path.join(__dirname, '..', 'uploads', 'products');
    const targetPath = path.join(uploadDir, storedName);

    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(targetPath, Buffer.from(match[2], 'base64'));

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    res.status(201).json({
      message: 'Product image uploaded successfully',
      imageUrl: `${baseUrl}/uploads/products/${storedName}`
    });
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  updateProductAvailability,
  uploadProductImage,
  deleteProduct
};
