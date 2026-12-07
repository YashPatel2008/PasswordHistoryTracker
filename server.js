require('dotenv').config();
const express = require('express');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');
const path = require('path');
const levenshtein = require('fast-levenshtein'); // Import the package

// Initialize Express app
const app = express();

if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
  console.error('Missing MONGO_URI or JWT_SECRET. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

// Middleware
app.use(bodyParser.json());

// Serve static files from the "public" directory
app.use(express.static(path.join(__dirname, 'public')));

// MongoDB connection
mongoose.connect(
  process.env.MONGO_URI,
  { useNewUrlParser: true, useUnifiedTopology: true }
)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log('Error connecting to MongoDB:', err));

// User Schema
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  passwordHistory: [String], // Storing plain passwords for Levenshtein check
});

const User = mongoose.model('User', userSchema);

// Route to change password
app.post('/change-password', async (req, res) => {
  const { username, currentPassword, newPassword, token } = req.body;
  const similarityThreshold = 5; // Set a threshold for password similarity

  try {
    // Verify the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(400).json({ error: 'User not found' });
    }

    // Check if the current password matches
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    // Check if the new password is the same as the current password
    if (currentPassword === newPassword) {
      return res.status(400).json({ error: 'New password cannot be the same as the current password.' });
    }

    // Check if the new password is similar to any old passwords
    for (let oldPassword of user.passwordHistory) {
      const distance = levenshtein.get(newPassword, oldPassword); // Compare plaintext passwords
      if (distance <= similarityThreshold) {
        return res.status(400).json({
          error: 'New password is too similar to a previous password. Please choose a different one.',
        });
      }
    }

    // Hash the new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    // Update the password and add the plaintext password to history
    user.password = hashedNewPassword;
    user.passwordHistory.push(newPassword); // Store plaintext password for similarity checks
    if (user.passwordHistory.length > 5) {
      user.passwordHistory.shift(); // Limit history to the last 5 passwords
    }

    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Error changing password:', error);
    res.status(500).json({ error: 'Server error. Please try again later.' });
  }
});


// Route to login or register user
app.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    let user = await User.findOne({ username });

    if (!user) {
      // Register the user
      const hashedPassword = await bcrypt.hash(password, 10);
      user = new User({
        username,
        password: hashedPassword,
        passwordHistory: [password], // Store the plain password initially
      });
      await user.save();
      return res.status(201).json({ message: 'User registered successfully. Please log in again.' });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Generate JWT
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.json({ message: 'Login successful', token });
  } catch (error) {
    console.error('Error during login:', error);
    res.status(500).json({ error: 'Server error. Please try again later.' });
  }
});

// Serve index.html for the root route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Server start
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
