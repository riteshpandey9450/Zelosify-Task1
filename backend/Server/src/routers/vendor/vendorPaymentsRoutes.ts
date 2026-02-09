import { Router } from "express";
import authVendor from "../../middlewares/auth/authVendorMiddleware.js";

const router = Router();

// Mock payments data
const mockPayments = [
  {
    id: "#CN-1001",
    customer: { initials: "AP", name: "Aman Pandey" },
    type: "Recruitment",
    status: "Paid",
    total: "$12,000.00",
    date: "Feb 05",
    people: "finance@zelosify.com",
  },
  {
    id: "#CN-1002",
    customer: { initials: "RP", name: "Ritesh Pandey" },
    type: "Staffing",
    status: "Pending",
    total: "$8,500.00",
    date: "Feb 08",
    people: "manager@zelosify.com",
  },
  {
    id: "#CN-1003",
    customer: { initials: "VS", name: "Vishal Kumar" },
    type: "Contract Hiring",
    status: "Paid",
    total: "$15,200.00",
    date: "Feb 12",
    people: "hr@zelosify.com",
  },
  {
    id: "#CN-1004",
    customer: { initials: "BK", name: "Rahul Shah" },
    type: "Recruitment",
    status: "Rejected",
    total: "$6,000.00",
    date: "Feb 14",
    people: "hr@zelosify.com",
  },
  {
    id: "#CN-1004",
    customer: { initials: "RS", name: "Rahul Shah" },
    type: "Recruitment",
    status: "Rejected",
    total: "$6,000.00",
    date: "Feb 14",
    people: "hr@zelosify.com",
  },
  
];


/**
 * GET /vendor/payments
 * Fetch payments data
 */
router.get("/payments", authVendor, async (req: any, res): Promise<void> => {
  try {
    // For now, return mock data
    res.json({
      payments: mockPayments,
      pagination: {
        currentPage: 1,
        totalPages: 1,
        totalItems: mockPayments.length,
        itemsPerPage: mockPayments.length,
      },
    });
  } catch (err) {
    console.error("Error fetching payments:", err);
    res.status(500).json({ error: "Failed to fetch payments" });
  }
});

/**
 * GET /vendor/payments/:id
 * Fetch payment details
 */
router.get("/payments/:id", authVendor, async (req: any, res): Promise<void> => {
  try {
    const { id } = req.params;
    const payment = mockPayments.find((p) => p.id === id);
    if (!payment) {
      res.status(404).json({ error: "Payment not found" });
      return;
    }
    res.json(payment);
  } catch (err) {
    console.error("Error fetching payment details:", err);
    res.status(500).json({ error: "Failed to fetch payment details" });
  }
});

export default router;