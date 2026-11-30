const express = require("express");

const router = express.Router();
const Product = require("../models/product");

const products = [
  {
    id: 1,
    name: "Wireless Bluetooth Headphones",
    slug: "wireless-bluetooth-headphones",
    description:
      "Premium wireless headphones with noise cancellation and crystal-clear sound.",
    price: 85000,
    discountPrice: 69999,
    category: "Electronics",
    brand: "SoundPro",
    sku: "ELEC-001",
    stock: 45,
    rating: 4.8,
    reviews: 124,
    images: ["/images/headphones-1.jpg", "/images/headphones-2.jpg"],
    colors: ["Black", "White", "Blue"],
    isFeatured: true,
    isAvailable: true,
    createdAt: "2026-10-01T10:00:00Z",
  },
  {
    id: 2,
    name: "Classic nylon Backpack",
    slug: "classic-leather-backpack",
    description:
      "A stylish and durable leather backpack suitable for work, school, and travel.",
    price: 55000,
    discountPrice: null,
    category: "Fashion",
    brand: "UrbanStyle",
    sku: "FAS-002",
    stock: 28,
    rating: 4.5,
    reviews: 86,
    images: ["/images/backpack-1.jpg", "/images/backpack-2.jpg"],
    colors: ["Brown", "Black"],
    isFeatured: true,
    isAvailable: true,
    createdAt: "2026-10-03T12:30:00Z",
  },
  {
    id: 3,
    name: "Smart Fitness Watch",
    slug: "smart-fitness-watch",
    description:
      "Track your daily activities, heart rate, sleep patterns, and fitness goals.",
    price: 120000,
    discountPrice: 99999,
    category: "Electronics",
    brand: "FitTech",
    sku: "ELEC-003",
    stock: 12,
    rating: 4.7,
    reviews: 203,
    images: ["/images/watch-1.jpg", "/images/watch-2.jpg"],
    colors: ["Black", "Silver", "Rose Gold"],
    isFeatured: true,
    isAvailable: true,
    createdAt: "2026-10-05T09:15:00Z",
  },
  {
    id: 4,
    name: "Minimalist Ceramic Coffee Mug",
    slug: "minimalist-ceramic-coffee-mug",
    description:
      "Elegant ceramic coffee mug with a comfortable handle and modern design.",
    price: 8500,
    discountPrice: null,
    category: "Home & Kitchen",
    brand: "HomeEssentials",
    sku: "HOM-004",
    stock: 100,
    rating: 4.3,
    reviews: 52,
    images: ["/images/mug-1.jpg", "/images/mug-2.jpg"],
    colors: ["White", "Beige", "Black"],
    isFeatured: false,
    isAvailable: true,
    createdAt: "2026-10-07T14:00:00Z",
  },
  {
    id: 5,
    name: "Men's Casual Sneakers",
    slug: "mens-casual-sneakers",
    description:
      "Comfortable everyday sneakers with a lightweight sole and breathable material.",
    price: 45000,
    discountPrice: 38000,
    category: "Footwear",
    brand: "StepUp",
    sku: "FOO-005",
    stock: 0,
    rating: 4.6,
    reviews: 167,
    images: ["/images/sneakers-1.jpg", "/images/sneakers-2.jpg"],
    colors: ["White", "Black", "Grey"],
    sizes: [40, 41, 42, 43, 44],
    isFeatured: false,
    isAvailable: false,
    createdAt: "2026-10-09T16:45:00Z",
  },
  {
    id: 6,
    name: "Portable Power Bank 20000mAh",
    slug: "portable-power-bank-20000mah",
    description:
      "High-capacity fast-charging power bank for smartphones and other devices.",
    price: 32000,
    discountPrice: 27500,
    category: "Electronics",
    brand: "PowerMax",
    sku: "ELEC-006",
    stock: 65,
    rating: 4.9,
    reviews: 312,
    images: ["/images/powerbank-1.jpg", "/images/powerbank-2.jpg"],
    colors: ["Black", "White"],
    isFeatured: true,
    isAvailable: true,
    createdAt: "2026-10-11T11:20:00Z",
  },
  {
    id: 7,
    name: "Luxury Skincare Gift Set",
    slug: "luxury-skincare-gift-set",
    description:
      "A complete skincare collection designed to keep your skin hydrated and refreshed.",
    price: 65000,
    discountPrice: 58000,
    category: "Beauty",
    brand: "GlowNaturals",
    sku: "BEA-007",
    stock: 19,
    rating: 4.4,
    reviews: 94,
    images: ["/images/skincare-1.jpg", "/images/skincare-2.jpg"],
    colors: [],
    isFeatured: false,
    isAvailable: true,
    createdAt: "2026-10-13T08:30:00Z",
  },
  {
    id: 8,
    name: "Adjustable Office Chair",
    slug: "adjustable-office-chair",
    description:
      "Ergonomic office chair with lumbar support, adjustable height, and breathable mesh.",
    price: 185000,
    discountPrice: 159000,
    category: "Furniture",
    brand: "ComfortSpace",
    sku: "FUR-008",
    stock: 8,
    rating: 4.7,
    reviews: 71,
    images: ["/images/chair-1.jpg", "/images/chair-2.jpg"],
    colors: ["Black", "Grey"],
    isFeatured: true,
    isAvailable: true,
    createdAt: "2026-10-15T13:10:00Z",
  },
];

const logger = (req, res, next) => {
  console.log(`${req.method} --- ${req.url} ---- ${new Date()}`);

  next();
};

router.get("/products/featured", logger, async (req, res) => {
  try {
    const featuredProducts = await Product.findAll({
      where: { isFeatured: true },
    });

    return res.json({
      message: "Featured products retrieved successfully",
      featuredProducts,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "error retrieving featured products" + error.message });
  }
});

router.get("/products", logger, async (req, res) => {
  try {
    const { category } = req.query;

    if (category) {
      const productCategory = await Product.findAll({
        where: { category: category },
      });

      return res.json({
        message: `Products with ${category} retrieved successfully`,
        productCategory,
      });
    }

    const products = await Product.findAll();

    return res.json({ message: "products retrieved successfully", products });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "error retrieving products" + error.message });
  }
});

const isUuid = (value) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );

// Numeric ids are looked up in the in-memory array, UUIDs in the database.
router.get("/product/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!isUuid(id)) {
      const foundProduct = products.find((product) => product.id == id);

      if (!foundProduct) {
        return res.status(404).json({ message: "Product not found" });
      }

      return res
        .status(200)
        .json({ message: "The product found successfully", foundProduct });
    }

    const foundProduct = await Product.findByPk(id);

    if (!foundProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    return res
      .status(200)
      .json({ message: "The product found successfully", foundProduct });
  } catch (error) {
    return res.status(500).json({
      message: "there was an error retrieving the product: " + error.message,
    });
  }
});

router.post("/add-product", async (req, res) => {
  try {
    const newProduct = req.body;

    const product = await Product.create(newProduct);

    return res.status(201).json({
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    console.error("Error creating product:", error);

    return res.status(500).json({
      message: "Unable to create product",
      error: error.message,
    });
  }
});

router.patch("/product/:id", (req, res) => {
  const { id } = req.params;
  const { stock } = req.body;

  const findProduct = products.findIndex((p) => p.id == id);

  const updatedProduct = { ...products[findProduct], stock };

  products[findProduct] = updatedProduct;

  return res
    .status(201)
    .json({ message: "product has been updated", products });
});

router.delete("/product/:id", (req, res) => {
  const { id } = req.params;

  const deletedProduct = products.filter((p) => p.id != parseInt(id));

  return res
    .status(201)
    .json({ message: "product successfully deleted", deletedProduct });
});

module.exports = router;
