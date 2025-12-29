const mongoose = require('mongoose');
const {Schema} = mongoose;

const ServiceSchema = new mongoose.Schema(
    {
        customer:
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        vehicle:
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Vehicle",
            required: true
        },

        serviceTypes:
        {
            type: [String],
            enum: ["battery", "motor", "software", "general"],
            required: true,
            validate:{
                validator: v => v.length > 0,
                message: "At  least one service type is required"
            }
        },

        problemDescription:
        {
            type: String,
            required: true
        },

        status:
        {
            type: String,
            enum: ["requested", "assigned", "in_progress", "completed", "closed"],
            default: "requested"
        },

        cancelledAt: Date,

        cancellationReason: {
            type: String
        },

        assignedTechnician:
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        preferredServiceDate: Date,

        completionDate: Date,

        estimatedCost: Number,

        finalCost: Number,

        isUnderWarranty: 
        {
            type: Boolean,
            required: true
        },

        batteryReport:
        {
            soc: Number, // soc - State of Charge
            soh: Number, // soh - State of Health
            temperature: Number
        }
    },
    {timestamps: true}
);

ServiceSchema.index({ vehicle: 1, status: 1 });
ServiceSchema.index({ customer: 1 });
ServiceSchema.index({ assignedTechnician: 1 });
ServiceSchema.index({ status: 1 });


module.exports = mongoose.model("Service", ServiceSchema);