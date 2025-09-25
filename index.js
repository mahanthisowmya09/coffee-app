// server.js
const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const path = require('path');
const bcrypt = require('bcrypt');
const User = require('./models/user'); // Ensure the path matches your setup

const app = express();
const port = process.env.PORT || 5000;

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/coffeeApp')
    .then(() => console.log("Connected to MongoDB"))
    .catch(err => console.log("MongoDB connection error:", err));

// Middleware to parse form data
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Serve the registration page
app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'register.html'));
});

// Handle registration form submission
app.post('/register', async (req, res) => {
    const { name, username, email, password } = req.body;
    console.log("Received registration data:", req.body); // Log the received data

    try {
        // Hash the password before saving
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser  = new User({ name, username, email, password: hashedPassword });

        // Save the new user to the database
        await newUser .save();
        console.log("User  registered successfully");
        res.redirect('/loginform'); // Redirect to the login page after registration
    } catch (error) {
        console.error("Error saving user:", error);
        if (error.code === 11000) {
            res.status(400).send("Username or email already exists.");
        } else {
            res.status(500).send("Error saving user. Please try again.");
        }
    }
});

// Serve the login page
app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'loginform.html'));
});

// Handle login form submission
app.post('/login', async (req, res) => {
    const { username, password } = req.body;

    try {
        const user = await User.findOne({ username });
        if (user && await bcrypt.compare(password, user.password)) {
            res.redirect('/home'); // Redirect to the homepage after successful login
        } else {
            res.status(401).send("Invalid username or password.");
        }
    } catch (error) {
        console.error("Error logging in:", error);
        res.status(500).send("Error logging in. Please try again.");
    }
});

// Serve the homepage
app.get('/home', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'homepage.html'));
});

// Redirect root URL to registration page
app.get('/', (req, res) => {
    res.redirect('/register');
});

// Handle 404 errors
app.use((req, res) => {
    res.status(404).send("404 Not Found");
});

// Start the server
app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});