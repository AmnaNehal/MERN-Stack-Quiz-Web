import mongoose from "mongoose"
import User from "../models/userModel.js"
import validator from 'validator';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const TOKEN_EXPIRES_IN = '24h';
const JWT_SECRET = process.env.JWT_SECRET;

//REGISTER 
export async function register(req, res) {
    try {
        const { name, password } = req.body;
        const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
        if (typeof name !== "string" || !name.trim() || !email || typeof password !== "string" || password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Enter a name, email and password of at least 6 characters.'
            })
        }
        if (!validator.isEmail(email)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid Email'
            })
        }
        const exists = await User.findOne({ email }).lean();
        if (exists) return res.status(409).json({ success: false, message: 'User already exists' })
        const newId = new mongoose.Types.ObjectId();
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new User({
            _id: newId,
            name,
            email,
            password: hashedPassword
        });
        await user.save();
        const token = jwt.sign({ id: newId.toString() }, JWT_SECRET, { expiresIn: TOKEN_EXPIRES_IN });
        return res.status(201).json({
            success: true,
            message: 'Account created successfully!',
            token,
            user: { id: user._id.toString(), name: user.name, email: user.email }
        });
    }
    catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({ success: false, message: 'User already exists' });
        }
        console.error('Register Error:', err.name);
        return res.status(500).json({
            success: false,
            message: 'Server error'
        })
    }
}

//LOGIN 
export async function login(req, res) {
    try {
        const { password } = req.body;
        const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
        if (!email || typeof password !== "string" || !password) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required.'
            })
        }
        const user = await User.findOne({ email });
        if (!user) return res.status(401).json({
            success: false,
            message: 'Invalid email or password'
        });
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({
            success: false,
            message: 'Invalid email or password',
        });
        const token = jwt.sign({ id: user._id.toString() }, JWT_SECRET, { expiresIn: TOKEN_EXPIRES_IN });
        return res.status(201).json({
            success: true,
            message: 'Login successfully!',
            token,
            user: { id: user._id.toString(), name: user.name, email: user.email }
        });
    }
    catch (err) {
        console.error('Login Error:', err);
        return res.status(500).json({
            success: false,
            message: 'Server error'
        })
    }
}


