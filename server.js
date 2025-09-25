const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const path = require('path');
const Coffee = require('./models/coff');
const User = require('./models/user');
const Contact = require('./models/contact');

// Define Order schema
const orderSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 100,
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    coffeeitem: {
        type: String,
        required: true
    }
});

const Order = mongoose.model('Order', orderSchema);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

app.use(session({
    secret: 'yourSecretKey',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false }
}));

mongoose.connect('mongodb://127.0.0.1:27017/coffeeApp')
    .then(() => console.log('MongoDB connected successfully!'))
    .catch(err => console.error('MongoDB connection error:', err));

// Serve login form as the homepage
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'loginform.html'));
});

app.get('/contact', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'contact.html'));
});


// CRUD for Contact
app.post('/contact', async (req, res) => {
    const { name, email, subject, message } = req.body;
    try {
        const newContact = new Contact({ name, email, subject, message });
        await newContact.save();
        res.status(200).send(`
            <html>
                <body align="center">
                    <h1>Message Sent Successfully!</h1>
                    <button><a href="/contact">Back to Contact Page</a></button>
                </body>
            </html>
        `);
    } catch (error) {
        console.error('Error processing contact form:', error);
        res.status(500).send('Internal Server Error');
    }
});
// Registration Route
app.post('/register', async (req, res) => {
    const { name, username, email, password } = req.body;
    try {
        const newUser = new User({ name, username, email, password });
        await newUser.save();
        res.redirect('/loginform.html');
    } catch (error) {
        if (error.code === 11000 && error.keyPattern.username) {
            res.status(400).send(`
                <html>
                    <body align="center">
                        <h1>Username already exists. Please choose a different username.</h1>
                        <button><a href="/register.html">Back to Registration</a></button>
                    </body>
                </html>
            `);
        } else {
            console.error('Error registering user:', error);
            res.status(500).send('Internal Server Error');
        }
    }
});


// Login Route
app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const user = await User.findOne({ username });
        if (user && user.password === password) {
            req.session.user = user;
            res.redirect('/homepage.html');
        } else {
            res.status(401).send("Invalid username or password.");
        }
    } catch (err) {
        console.error('Error logging in:', err);
        res.status(500).send("Error logging in.");
    }
});

// Delete User Route
app.post('/delete', async (req, res) => {
    const { name } = req.body;
    try {
        const result = await User.deleteOne({ name });
        if (result.deletedCount > 0) {
            res.send(`
                <html>
                    <body align="center">
                        <h1>Record Deleted Successfully.</h1><br>
                        <button><a href="/homepage.html">Go Back</a></button>
                    </body>
                </html>`);
        } else {
            res.send("User not found");
        }
    } catch (err) {
        console.error(err);
        res.send('Error deleting record');
    }
});

// Display User Route by Email
app.post('/display', async (req, res) => {
    const { email } = req.body;
    try {
        const user = await User.findOne({ email });
        if (user) {
            res.send(`
                <html>
                    <body align="center">
                        <h1>User Record</h1>
                        <table border="2" align="center">
                            <tr><td>Name</td><td>${user.name}</td></tr>
                            <tr><td>Username</td><td>${user.username}</td></tr>
                            <tr><td>Email</td><td>${user.email}</td></tr>
                            <tr><td>Password</td><td>${user.password}</td></tr>
                        </table>
                        <button><a href="/homepage.html">Go Back</a></button>
                    </body>
                </html>
            `);
        } else {
            res.send("User not found");
        }
    } catch (err) {
        console.error(err);
        res.send('Error finding user');
    }
});

// Display All Users Route
app.post('/displayall', async (req, res) => {
    try {
        const users = await User.find({});
        res.send(`
            <html>
                <head>
                    <style>
                        body {
                            font-family: Arial, sans-serif;
                            display: flex;
                            flex-direction: column;
                            align-items: center;
                            background-color: #f8f9fa;
                        }
                        h1 {
                            color: #333;
                        }
                        table {
                            width: 80%;
                            border-collapse: collapse;
                            margin: 20px 0;
                        }
                        table, th, td {
                            border: 1px solid #ddd;
                        }
                        th, td {
                            padding: 12px;
                            text-align: left;
                        }
                        th {
                            background-color: #f2f2f2;
                            color: #333;
                        }
                        tr:nth-child(even) {
                            background-color: #f9f9f9;
                        }
                        tr:hover {
                            background-color: #f1f1f1;
                        }
                        button {
                            background-color: #4CAF50;
                            color: white;
                            padding: 10px 20px;
                            margin-top: 20px;
                            border: none;
                            cursor: pointer;
                            font-size: 16px;
                        }
                        button a {
                            color: white;
                            text-decoration: none;
                        }
                    </style>
                </head>
                <body>
                    <h1>All User Records</h1>
                    <table>
                        <tr><th>Name</th><th>Username</th><th>Email</th></tr>
                        ${users.map(user => `
                            <tr>
                                <td>${user.name}</td>
                                <td>${user.username}</td>
                                <td>${user.email}</td>
                            </tr>`).join('')}
                    </table>
                    <button><a href="/homepage.html">Go Back</a></button>
                </body>
            </html>
        `);
    } catch (err) {
        console.error(err);
        res.send('Error fetching records');
    }
});

// Display All Contacts Route
app.get('/displayall1', async (req, res) => {
    try {
        const contacts = await Contact.find();
        let contactListHTML = `
            <html>
                <head>
                    <style>
                        body {
                            font-family: Arial, sans-serif;
                            display: flex;
                            flex-direction: column;
                            align-items: center;
                            background-color: #f8f9fa;
                        }
                        h1 {
                            color: #333;
                        }
                        table {
                            width: 80%;
                            border-collapse: collapse;
                            margin: 20px 0;
                        }
                        table, th, td {
                            border: 1px solid #ddd;
                        }
                        th, td {
                            padding: 12px;
                            text-align: left;
                        }
                        th {
                            background-color: #f2f2f2;
                            color: #333;
                        }
                        tr:nth-child(even) {
                            background-color: #f9f9f9;
                        }
                        tr:hover {
                            background-color: #f1f1f1;
                        }
                        button {
                            background-color: #4CAF50;
                            color: white;
                            padding: 10px 20px;
                            margin-top: 20px;
                            border: none;
                            cursor: pointer;
                            font-size: 16px;
                        }
                        button a {
                            color: white;
                            text-decoration: none;
                        }
                    </style>
                </head>
                <body>
                    <h1>All Contact Records</h1>
                    <table>
                        <tr><th>Name</th><th>Email</th><th>Subject</th><th>Message</th></tr>
        `;
        contacts.forEach(contact => {
            contactListHTML += `
                <tr>
                    <td>${contact.name}</td>
                    <td>${contact.email}</td>
                    <td>${contact.subject}</td>
                    <td>${contact.message}</td>
                </tr>
            `;
        });
        contactListHTML += `
                    </table>
                    <button><a href="/homepage.html">Go Back</a></button>
                </body>
            </html>
        `;
        res.send(contactListHTML);
    } catch (err) {
        console.error(err);
        res.send('Error fetching contacts');
    }
});

app.post('/deleteContact', async (req, res) => {
    const { email } = req.body; // Get the email from the request body
    try {
        // Delete the contact by email
        const result = await Contact.deleteOne({ email: email });
        
        // Check if a document was deleted
        if (result.deletedCount > 0) {
            res.status(200).send('Contact deleted successfully');
        } else {
            res.status(404).send('Contact not found');
        }
    } catch (error) {
        console.error('Error deleting contact:', error);
        res.status(500).send('Error deleting contact');
    }
});

// Update Route
app.post('/update', async (req, res) => {
    const { name, username, email, password } = req.body;
    try {
        const result = await User.updateOne({ email }, { name, username, password });
        if (result.matchedCount > 0) {
            res.send(`
                <html>
                    <body align="center">
                        <h1>Record Updated Successfully</h1>
                        <button><a href="/homepage.html">Go Back</a></button>
                    </body>
                </html>
            `);
        } else {
            res.send("User not found");
        }
    } catch (err) {
        console.error(err);
        res.send('Error updating record');
    }
});

// Display All Orders Route
app.get('/orders', async (req, res) => {
    try {
        const orders = await Order.find({}); // Fetch all orders from the database
        res.send(`
            <html>
                <head>
                    <style>
                        body {
                            font-family: Arial, sans-serif;
                            display: flex;
                            flex-direction: column;
                            align-items: center;
                            background-color: #f8f9fa;
                        }
                        h1 {
                            color: #333;
                        }
                        table {
                            width: 80%;
                            border-collapse: collapse;
                            margin: 20px 0;
                        }
                        table, th, td {
                            border: 1px solid #ddd;
                        }
                        th, td {
                            padding: 12px;
                            text-align: left;
                        }
                        th {
                            background-color: #f2f2f2;
                            color: #333;
                        }
                        tr:nth-child(even) {
                            background-color: #f9f9f9;
                        }
                        tr:hover {
                            background-color: #f1f1f1;
                        }
                        button {
                            background-color: #e74c3c;
                            color: white;
                            padding: 8px 12px;
                            border: none;
                            cursor: pointer;
                            font-size: 14px;
                        }
                        button:hover {
                            background-color: #c0392b;
                        }
                        a {
                            text-decoration: none;
                            color: white;
                        }
                    </style>
                </head>
                <body>
                    <h1>All Orders</h1>
                    <table>
                        <tr><th>Username</th><th>Price (₹)</th><th>Coffee-Item</th><th>Action</th></tr>
                        ${orders.map(order => `
                            <tr>
                                <td>${order.username}</td>
                                <td>${order.price}</td>
                                <td>${order.coffeeitem}</td>
                                <td>
                                    <button onclick="deleteOrder('${order.username}')">Delete</button>
                                </td>
                            </tr>`).join('')}
                    </table>
                    <button><a href="/homepage.html">Go Back</a></button>
                    <script>
                        async function deleteOrder(username) {
                            if (confirm('Are you sure you want to delete the order for ' + username + '?')) {
                                try {
                                    const response = await fetch('/orders/delete', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ username })
                                    });

                                    if (response.ok) {
                                        alert('Order deleted successfully');
                                        location.reload(); // Reload the page to reflect the changes
                                    } else {
                                        const error = await response.json();
                                        alert('Error: ' + error.message);
                                    }
                                } catch (err) {
                                    console.error('Error deleting order:', err);
                                    alert('Failed to delete the order');
                                }
                            }
                        }
                    </script>
                </body>
            </html>
        `);
    } catch (err) {
        console.error('Error fetching orders:', err);
        res.status(500).send('Error fetching orders');
    }
});

// Delete route to handle deletion of orders by username
app.get('/orders', async (req, res) => {
    try {
        const orders = await Order.find({}); // Fetch all orders from the database
        res.send(`
            <html>
                <head>
                    <style>
                        body {
                            font-family: Arial, sans-serif;
                            display: flex;
                            flex-direction: column;
                            align-items: center;
                            background-color: #f8f9fa;
                        }
                        h1 {
                            color: #333;
                        }
                        table {
                            width: 80%;
                            border-collapse: collapse;
                            margin: 20px 0;
                        }
                        table, th, td {
                            border: 1px solid #ddd;
                        }
                        th, td {
                            padding: 12px;
                            text-align: left;
                        }
                        th {
                            background-color: #f2f2f2;
                            color: #333;
                        }
                        tr:nth-child(even) {
                            background-color: #f9f9f9;
                        }
                        tr:hover {
                            background-color: #f1f1f1;
                        }
                        button {
                            background-color: #e74c3c;
                            color: white;
                            padding: 8px 12px;
                            border: none;
                            cursor: pointer;
                            font-size: 14px;
                        }
                        button:hover {
                            background-color: #c0392b;
                        }
                        a {
                            text-decoration: none;
                            color: white;
                        }
                    </style>
                </head>
                <body>
                    <h1>All Orders</h1>
                    <table>
                        <tr><th>Username</th><th>Price (₹)</th><th>Coffee-Item</th><th>Action</th></tr>
                        ${orders.map(order => `
                            <tr>
                                <td>${order.username}</td>
                                <td>${order.price}</td>
                                <td>${order.coffeeitem}</td>
                                <td>
                                    <button onclick="deleteOrder('${order.username}')">Delete</button>
                                </td>
                            </tr>`).join('')}
                    </table>
                    <button><a href="/homepage.html">Go Back</a></button>
                    <script>
                        async function deleteOrder(username) {
                            if (confirm('Are you sure you want to delete the order for ' + username + '?')) {
                                try {
                                    const response = await fetch('/orders/delete', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ username })
                                    });

                                    if (response.ok) {
                                        alert('Order deleted successfully');
                                        location.reload(); // Reload the page to reflect the changes
                                    } else {
                                        const error = await response.json();
                                        alert('Error: ' + error.message);
                                    }
                                } catch (err) {
                                    console.error('Error deleting order:', err);
                                    alert('Failed to delete the order');
                                }
                            }
                        }
                    </script>
                </body>
            </html>
        `);
    } catch (err) {
        console.error('Error fetching orders:', err);
        res.status(500).send('Error fetching orders');
    }
});

// Delete route to handle deletion of orders by username
app.post('/orders/delete', async (req, res) => {
    try {
        const { username } = req.body; // Extract username from request body

        if (!username) {
            return res.status(400).json({ message: 'Username is required' });
        }

        const deletedOrder = await Order.findOneAndDelete({ username }); // Delete order by username

        if (!deletedOrder) {
            return res.status(404).json({ message: 'Order not found for the given username' });
        }

        res.status(200).json({ message: 'Order deleted successfully' });
    } catch (err) {
        console.error('Error deleting order:', err);
        res.status(500).json({ message: 'Internal server error' });
    }
});


// Place Order Route
app.post('/placeOrder', async (req, res) => { // Updated route to /placeOrder
    const { username, price, coffeeitem } = req.body; // Ensure field names match the frontend
    try {
        const newOrder = new Order({ username, price, coffeeitem }); // Create new order
        await newOrder.save(); // Save order to the database
        res.status(200).json({ success: true }); // Send JSON response indicating success
    } catch (error) {
        console.error('Error placing order:', error);
        res.status(500).send('Error placing order');
    }
});

// Admin Login Route
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'admin123';

app.post('/adminlogin', (req, res) => {
    const { username, password } = req.body;
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        res.redirect('admin.html');
    } else {
        res.send('Invalid admin credentials');
    }
});





app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
