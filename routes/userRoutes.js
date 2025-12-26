const express = require('express');
const router = express.Router();
const { createUser, getUsers, getUser, updateUser, deleteUser } = require('../controllers/userController');

router.post('/', createUser);       // Create user
router.get('/', getUsers);          // Get all users
router.get('/:id', getUser);        // Get single user by ID
router.patch('/:id', updateUser);   // Update user
router.delete('/:id', deleteUser);  // Delete user

module.exports = router;
