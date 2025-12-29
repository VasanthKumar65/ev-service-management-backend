const User = require('../models/User');
const bcrypt = require('bcryptjs')
const dotenv = require('dotenv');
const jwt = require('jsonwebtoken')
const createError = require('../utils/error')
dotenv.config();

const register = async (req, res, next) => {
    try {
        const salt = bcrypt.genSaltSync(10);
        const hashedPassword = bcrypt.hashSync(req.body.password, salt);
        const newUser = await User.create(
            {
                name: req.body.name,
                email: req.body.email,
                password: hashedPassword,
                role: "customer"
            }
        )
        res.status(201).send("User Successfully Created")

    }

    catch (err) {
        next(err);
    }
}

const login = async (req, res, next) => {
    try {
        const user = await User.findOne({ email: req.body.email });
        if (!user) {
            return next(createError(404, "User not found"));
        }

        const isPasswordCorrect = await bcrypt.compare(req.body.password, user.password);
        if (!isPasswordCorrect) {
            return next(createError(400, "Wrong Password or Username"));
        }

        const token = jwt.sign({id: user._id, role: user.role}, process.env.JWT_SECRET_KEY, {expiresIn: "1d"});

        const {password, ...otherDetails } = user._doc;
        res.cookie("access_token", token, {
            httpOnly:true,
            sameSite: "strict",
            secure: process.env.NODE_ENV === "production"
        }).status(200).json({...otherDetails});
    }

    catch (err) {
        next(err);
    }
}


module.exports = { register, login };