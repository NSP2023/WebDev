const Trainer = require('../models/trainerModel');

// CREATE
const createTrainer = async (req, res) => {
  try {
    const trainer = await Trainer.create(req.body);
    res.status(201).json(trainer);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// GET ALL
const getTrainers = async (req, res) => {
  try {
    const trainers = await Trainer.find({});
    res.status(200).json(trainers);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// GET SINGLE
const getTrainer = async (req, res) => {
  try {
    const trainer = await Trainer.findById(req.params.id);
    if(!trainer) return res.status(404).json({error:'No trainer found'});
    res.status(200).json(trainer);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// UPDATE
const updateTrainer = async (req, res) => {
  try {
    const trainer = await Trainer.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if(!trainer) return res.status(404).json({error:'No trainer found'});
    res.status(200).json(trainer);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// DELETE
const deleteTrainer = async (req, res) => {
  try {
    const trainer = await Trainer.findByIdAndDelete(req.params.id);
    if(!trainer) return res.status(404).json({error:'No trainer found'});
    res.status(200).json(trainer);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

module.exports = {
  createTrainer,
  getTrainers,
  getTrainer,
  updateTrainer,
  deleteTrainer
};
