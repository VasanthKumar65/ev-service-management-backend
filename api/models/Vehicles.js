const mongoose = require('mongoose');
const {schema} = mongoose;

const VehicleSchema = new mongoose.Schema(
    {
        owner:
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        
        vehicleNumber:
        {
            type: String,
            required: true,
            unique: true
        },
        
        modelName: String,

        batteryType: String,

        purchaseDate: Date,

        warrantyValidTill: Date,

        isActive:
        {
            type: Boolean,
            default: true
        }
    },
    {timestamps: true}
);

VehicleSchema.index({ owner: 1 });
VehicleSchema.index({ isActive: 1 });

module.exports = mongoose.model("Vehicle", VehicleSchema);