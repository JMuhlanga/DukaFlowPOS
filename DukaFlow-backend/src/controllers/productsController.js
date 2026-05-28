const productsService = require('../services/productsService');

exports.getProducts = async (req, res) => {
    try {
        const data = await productsService.getProducts();
        res.json(data);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.getProductById = async (req, res) => {
    try {
        const data = await productsService.getProductById(req.params.id);
        res.json(data);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.addProduct = async (req, res) => {
    try {
        const { name, sku, category } = req.body;
        const price = Number(req.body.price);
        const stock_quantity = parseInt(req.body.stock_quantity, 10);
        const min_stock_level = parseInt(req.body.min_stock_level, 10);
        const image_url = req.file ? `/uploads/products/${req.file.filename}` : null;

        const data = await productsService.addProduct({
            name, sku, price, stock_quantity, min_stock_level, category, image_url,
        });
        res.json(data);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.updateProduct = async (req, res) => {
    try {
        const id = req.params.id;
        const { name, sku, category } = req.body;
        const price = Number(req.body.price);
        const stock_quantity = parseInt(req.body.stock_quantity, 10);
        const min_stock_level = parseInt(req.body.min_stock_level, 10);
        // New file takes priority; otherwise keep the existing URL sent from the client
        const image_url = req.file
            ? `/uploads/products/${req.file.filename}`
            : (req.body.image_url ?? null);

        const data = await productsService.updateProduct({
            id, name, sku, price, stock_quantity, min_stock_level, category, image_url,
        });
        res.json(data);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.deleteProduct = async (req, res) => {
    try {
        const data = await productsService.deleteProduct(req.params.id);
        res.json(data);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.modifyStockQuantity = async (req, res) => {
    try {
        const id = req.params.id;
        const { quantity } = req.body;
        const data = await productsService.modifyStockQuantity({ id, quantity });
        res.json(data);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};
