const express = require('express');
const router = express.Router();
const { createTrainer, getTrainers, getTrainer, updateTrainer, deleteTrainer } = require('../controllers/trainerController');

// ROUTES
router.post('/', createTrainer);
router.get('/', getTrainers);
router.get('/:id', getTrainer);
router.patch('/:id', updateTrainer);
router.delete('/:id', deleteTrainer);

module.exports = router;
