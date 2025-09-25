
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    Name: { type: String, required: true },
    Username: { type: String, required: true },
    Email: { type: String, required: true, unique: true }, // unique constraint for email
    Password: { type: String, required: true }
});

// Create and export the model
module.exports = mongoose.model('User', userSchema);
