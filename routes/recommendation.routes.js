const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/recommendation.controller');
const authUser = require('../middleware/authUser');

router.get('/', authUser, ctrl.getSmartRecommendations);

module.exports = router;
