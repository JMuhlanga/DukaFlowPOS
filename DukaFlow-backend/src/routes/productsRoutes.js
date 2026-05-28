const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();
const productsController = require('../controllers/productsController');

const storage = multer.diskStorage({
    destination: path.join(__dirname, '../../uploads/products'),
    filename: (req, file, cb) => {
        const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
        cb(null, unique + path.extname(file.originalname).toLowerCase());
    },
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) cb(null, true);
        else cb(new Error('Only image files are allowed'));
    },
});

router.get('/', productsController.getProducts);
router.get('/:id', productsController.getProductById);
router.post('/', upload.single('image'), productsController.addProduct);
router.put('/:id', upload.single('image'), productsController.updateProduct);
router.patch('/:id/stock', productsController.modifyStockQuantity);
router.delete('/:id', productsController.deleteProduct);

module.exports = router;
