
const express = require('express');
const router = express.Router();
const { registerUser } = require('./register');
const { loginUser } = require('./login');
router.post('/register', registerUser);
router.post('/login', loginUser);

module.exports = router;
