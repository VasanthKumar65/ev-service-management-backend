const mongoose = require('mongoose');
const {Schema} = mongoose;

const UserSchema = new mongoose.Schema(
    {
        name:
        {
            type:String,
            required: true,
            trim: true
        },

        email:
        {

            type: String,
            required: true,
            unique: true,
            lowercase:true
        },

        password:
        {
            type: String,
            required: true
        },

        role:
        {
            type: String,
            enum: ["customer", "technician", "admin"],
            default: "customer"
        },

        specializations:
        {
            type:[String],
            enum: ["battery", "motor", "software", "general"],
            default: []
        },

        isActive:
        {
            type: Boolean,
            default: true
        }
    },

    {timestamps: true}
);

module.exports = mongoose.model("User", UserSchema);