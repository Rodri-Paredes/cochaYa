const express = require('express');
const router = express.Router();
const {
  getIncidents,
  getIncidentById,
  getSubmissionStatus,
  createIncident,
  updateIncident,
  deleteIncident,
  getNearby,
  getPublicMap,
} = require('../controllers/incidentController');
const { protect } = require('../middleware/auth');

router.get('/public-map', getPublicMap);
router.route('/').get(protect, getIncidents).post(protect, createIncident);
router.get('/submission-status', protect, getSubmissionStatus);
router.get('/nearby', protect, getNearby);

router
  .route('/:id')
  .get(protect, getIncidentById)
  .put(protect, updateIncident)
  .delete(protect, deleteIncident);

module.exports = router;
