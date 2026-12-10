const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require('jsonwebtoken')
const router = express.Router();
const User = require("../models/user.js");
const { registerUser, login } =  require('../controllers/user.js')

router.post("/register", registerUser)

router.post("/login", login)

module.exports = router;
