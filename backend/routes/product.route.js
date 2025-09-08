import express from "express";
import { getAllProducts,getFeaturedProducts, createProduct, deleteProduct , getRecommendedProducts, getProductsByCategory,toggleFeaturedProduct } from "../controllers/product.controller.js";
import { protectRoute,adminRoute } from "../middlewares/auth.middlewares.js";

const router =express.Router();

router.get("/",protectRoute, adminRoute, getAllProducts); // All the products are not meant to be visible for the users . Only the admin should be able to see all products . Users will be shown the products on the basis of these few middleware checks .
router.get("/featured",getFeaturedProducts);
router.get("/recommendations",getRecommendedProducts);
router.get("/category/:category",getProductsByCategory);
router.post("/",protectRoute,adminRoute,createProduct); // only admin will be allowed to create a product . 
router.patch("/:id",protectRoute,adminRoute,toggleFeaturedProduct); // to make and remove a product from featured products
router.delete("/:id",protectRoute,adminRoute,deleteProduct);


export default router;