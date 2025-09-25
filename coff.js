const mongoose = require('mongoose');
const coffeeSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    roast: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    }
});

// Create the Coffee model based on the schema
const Coffee = mongoose.model('Coffee', coffeeSchema);

module.exports = Coffee;
