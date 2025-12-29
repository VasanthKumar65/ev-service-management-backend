const User = require('../models/User');
const bcrypt = require('bcryptjs')
const dotenv = require('dotenv');
dotenv.config();


const updateUser = async (req, res, next) => {
    try {
        const {role, isActive, ...updateData} = req.body;
        
        if(updateData.password)
        {
            const salt = bcrypt.genSaltSync(10);
            updateData.password = bcrypt.hashSync(updateData.password, salt);
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.params.id,
            { $set: updateData },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedUser) {
            return res.status(404).json({ message: "User not found" })
        }
        const {password, ...otherDetails } = updatedUser._doc;
        res.status(200).json(otherDetails);
    }

    catch (err) {
        next(err);
    }
}

const deleteUser = async (req, res, next) => {
    try {
        const deletedUser = await User.findByIdAndUpdate(
            req.params.id,
            { $set: { isActive: false } },
            { new: true }
        );

        if (!deletedUser) {
            return res.status(404).json({ message: "User not found" });
        }
        const {password, ...otherDetails } = deletedUser._doc;
        res.status(200).json({
            message: "User deleted successfully",
            User: otherDetails
        });
    }

    catch (err) {
        next(err);
    }
}

const restoreUser = async (req, res, next) => {
    try {
        const restoredUser = await User.findByIdAndUpdate(req.params.id,
            { $set: { isActive: true } },
            { new: true }
        );

        if (!restoredUser) {
            return res.status(404).json({ message: "User not found" });
        }
        const {password, ...otherDetails } = restoredUser._doc;
        res.status(200).json({
            message: "User is restored successfully",
            User: otherDetails
        });
    }

    catch (err) {
        next(err);
    }
}

const getSpecificUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        const {password, ...otherDetails } = user._doc;
        res.status(200).json(otherDetails);
    }

    catch (err) {
        next(err);
    }
}

const getAllUsers = async (req, res, next) => {
    try {
        const users = await User.find({ isActive: true });
        const sanitizedUsers = users.map(user=>{
            const {password, ...otherDetails} = user._doc;
            return otherDetails;
        })
        res.status(200).json(sanitizedUsers);
    }
    catch (err) {
        next(err);
    }
}

module.exports = { updateUser, deleteUser, restoreUser, getSpecificUser, getAllUsers };