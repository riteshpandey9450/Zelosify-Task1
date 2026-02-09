import express from "express";
import vendorRequestRoutes from "./vendorRequestRoutes.js";
import vendorOpenings from "./vendorOpeningsTestRoutes.js";
import vendorPaymentsRoutes from "./vendorPaymentsRoutes.js";

const router = express.Router();

/**
 * @route /vendor/requests
 */
router.use("/", vendorRequestRoutes);

/**
 * @route /vendor/openings
 */
router.use("/", vendorOpenings);

/**
 * @route /vendor/payments
 */
router.use("/", vendorPaymentsRoutes);

export default router;
