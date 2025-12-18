// const User = require('../models/User');
// const amqp = require('amqplib');
// const jwt = require('jsonwebtoken');
// const bcrypt = require('bcrypt');
// const axios = require('axios');

// // @desc  Get all users
// // @route GET /api/v1/users
// // @access Public
// const getUsers = async (req, res, next) => {
//     try {
//       const users = await User.find();
  
//       return res.status(200).json({
//         success: true,
//         count: users.length,
//         data: users
//       });
//     } catch (err) {
//       console.error(err);
//       res.status(500).json({ error: 'Server error' });
//     }
//   };
  
//   // @desc  Create a user
//   // @route POST /api/v1/users
//   // @access Public
// const addUser = async (req, res) => {
//     try {
//       const {name, email, password } = req.body;
//       const hashedPassword = await bcrypt.hash(password, 10);
//       const user = new User({ name, email, password: hashedPassword });
//       await user.save();
  
//       // Notify Progress Service directly
//       const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
//       await axios.post('http://localhost:6050/api/v1/progress/init', {
//         userId: user._id
//       }, {
//         headers: { Authorization: `Bearer ${token}` }
//       });
  
//       res.status(201).json({ success: true, token });
//     } catch (error) {
//       res.status(400).json({ error: error.message });
//     }
//   };

// module.exports = {addUser, getUsers};

// @access Public
// const addUser = async (req, res) => {
//     try {
//         // Log the incoming request body for debugging
//         console.log('Request body:', req.body);

//         // Destructure and validate required fields
//         const { name, email, password } = req.body;
//         if (!name || !email || !password) {
//             return res.status(400).json({
//                 success: false,
//                 error: 'Please provide name, email, and password'
//             });
//         }

//         // Hash the password
//         const hashedPassword = await bcrypt.hash(password, 10);

//         // Create and save the user
//         const user = new User({ name, email, password: hashedPassword });
//         await user.save();

//         // Generate JWT token
//         const jwtSecret = process.env.JWT_SECRET;
//         if (!jwtSecret) {
//             throw new Error('JWT_SECRET is not defined in environment variables');
//         }
//         const token = jwt.sign({ id: user._id }, jwtSecret, { expiresIn: '1h' });

//         // Notify Progress Service (optional, can be commented out for testing)
//         try {
//             await axios.post(
//                 'http://localhost:6050/api/v1/progress/init',
//                 { userId: user._id },
//                 { headers: { Authorization: `Bearer ${token}` } } // Fixed here
//             );
//             console.log('Progress service notified successfully');
//         } catch (axiosError) {
//             console.error('Failed to notify progress service:', axiosError.message);
//             // Not throwing an error here to avoid failing the registration
//         }

//         // Send success response
//         res.status(201).json({ success: true, token });
//     } catch (error) {
//         console.error('Error in addUser:', error);
//         res.status(400).json({ success: false, error: error.message });
//     }
// };

// module.exports = { addUser, getUsers };




const User = require('../models/User');
const amqp = require('amqplib'); // Not used in this snippet, but kept for completeness
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const axios = require('axios');

// @desc  Get all users
// @route GET /api/v1/users
// @access Public
const getUsers = async (req, res, next) => {
    try {
        const users = await User.find();
        return res.status(200).json({
            success: true,
            count: users.length,
            data: users
        });
    } catch (err) {
        console.error('Error in getUsers:', err);
        res.status(500).json({ success: false, error: 'Server error' });
    }
};

// @desc  Create a user
// @route POST /api/v1/users
// @access Public
const addUser = async (req, res) => {
    try {
        // Log the incoming request body for debugging
        console.log('Request body:', req.body);

        // Destructure and validate required fields
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                error: 'Please provide name, email, and password'
            });
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create and save the user
        const user = new User({ name, email, password: hashedPassword });
        await user.save();

        // Generate JWT token
        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret) {
            throw new Error('JWT_SECRET is not defined in environment variables');
        }
        const token = jwt.sign({ id: user._id }, jwtSecret, { expiresIn: '1h' });

        // Notify Progress Service (optional, can be commented out for testing)
        try {
            await axios.post(
                'http://localhost:6050/api/v1/progress/init',
                { userId: user._id },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            console.log('Progress service notified successfully');
        } catch (axiosError) {
            console.error('Failed to notify progress service:', axiosError.message);
            // Not throwing an error here to avoid failing the registration
        }

        // Send success response
        res.status(201).json({ success: true, token });
    } catch (error) {
        console.error('Error in addUser:', error);
        res.status(400).json({ success: false, error: error.message });
    }
};

module.exports = { addUser, getUsers };

