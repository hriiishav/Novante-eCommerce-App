import express from "express";
import { addToCart,getCartProducts,removeAllFromCart,updateQuantity } from "../controllers/cart.controller.js";
import { protectRoute } from "../middlewares/auth.middlewares.js";
const router = express.Router();

router.post("/",protectRoute,addToCart);
router.get("/",protectRoute,getCartProducts);
router.delete("/",protectRoute,removeAllFromCart); // remove the entire product from cart i.e. all the quantities available.
router.put("/:id",protectRoute,updateQuantity);

export default router;