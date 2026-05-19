const express = require('express');
const router = express.Router();
const {
  addComplaint,
  getAllComplaints,
  getComplaintById,
  updateComplaintStatus,
  deleteComplaint,
  searchByLocation,
} = require('../controllers/complaintController');
const { protect } = require('../middleware/authMiddleware');
const { validateComplaint } = require('../middleware/validationMiddleware');

// GET /api/complaints/search?location=Ghaziabad  (must be before /:id)
router.get('/search', searchByLocation);

// GET /api/complaints - get all complaints
router.get('/', getAllComplaints);

// POST /api/complaints - add new complaint
router.post('/', validateComplaint, addComplaint);

// GET /api/complaints/:id - get single complaint
router.get('/:id', getComplaintById);

// PUT /api/complaints/:id - update complaint status (protected)
router.put('/:id', protect, updateComplaintStatus);

// DELETE /api/complaints/:id - delete complaint (protected)
router.delete('/:id', protect, deleteComplaint);

module.exports = router;
