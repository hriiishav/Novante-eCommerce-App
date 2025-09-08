import express from "express";
import { protectRoute } from "../middlewares/auth.middlewares.js";
import { getCoupon,validateCoupon } from "../controllers/coupon.controller.js";

const router = express.Router();

router.get("/",protectRoute,getCoupon); // to get the current user's coupon.
router.get("/validate",protectRoute,validateCoupon);

export default router;