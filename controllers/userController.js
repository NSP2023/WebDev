const User = require('../models/userModel');

// Create new user
const createUser = async (req, res) => {
  try {
    const user = await User.create(req.body);
    res.status(200).json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Get all users
const getUsers = async (req, res) => {
  const filter = {};
  if(req.query.membershipType) filter.membershipType = req.query.membershipType;
  if(req.query.active) filter.active = req.query.active === 'true';
  
  const users = await User.find(filter).sort({createdAt: -1});
  res.status(200).json(users);
};

// Get single user
const getUser = async (req, res) => {
  const { id } = req.params;
  const user = await User.findById(id);
  if(!user) return res.status(404).json({error: 'No such user'});
  res.status(200).json(user);
};

// Update user
const updateUser = async (req, res) => {
  const { id } = req.params;
  const user = await User.findByIdAndUpdate(id, req.body, { new: true });
  if(!user) return res.status(404).json({error: 'No such user'});
  res.status(200).json(user);
};

// Delete user
const deleteUser = async (req, res) => {
  const { id } = req.params;
  const user = await User.findByIdAndDelete(id);
  if(!user) return res.status(404).json({error: 'No such user'});
  res.status(200).json(user);
};

module.exports = { createUser, getUsers, getUser, updateUser, deleteUser };
