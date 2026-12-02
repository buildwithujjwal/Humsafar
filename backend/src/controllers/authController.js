import jwt from "jsonwebtoken";
import User from "../models/User.js";

const generateToken = (id) =>
    jwt.sign({id}, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    });


// POST /api/auth/register
export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: "All fields are required"});
        }

        const existing = await User.findOne({email});
        if (existing) {
            return res.status(400).json({ message: "Email already registered"});
        }

        const user = await User.create({ name, email, password});

        res.status(201).json({
            id: user._id,
            name: user.name, 
            email: user.email,
            role: user.role,
            token: generateToken(user._id),
        });
    } catch (error) {
        res.status(500).json({message: error.message});
    }
};

// POST /api/auth/login
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password required" });  
        }

        const user = await User.findOne({email}).select("+password");

        if (!user || !(await user.matchPassword(password))) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id),
        });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/auth/me  (protected)
export const getMe = async (req, res) => {
    res.json(req.user);
};
