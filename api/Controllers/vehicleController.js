const Vehicle = require('../models/Vehicles');
const Service = require('../models/Service');
const createError = require('../utils/error');

const registerVehicle = async (req, res, next) => {
    try {
        const savedVehicle = await Vehicle.create(
            {
                owner: req.user.id,
                vehicleNumber: req.body.vehicleNumber,
                modelName: req.body.modelName,
                batteryType: req.body.batteryType,
                purchaseDate: req.body.purchaseDate,
                warrantyValidTill: req.body.warrantyValidTill
            }
        )
        res.status(201).json(savedVehicle);
    }

    catch (err) {
        next(err);
    }
}

const updateVehicle = async (req, res, next) => {
    try {
        const {owner, isActive, ...updateData} = req.body;
        const updatedVehicle = await Vehicle.findByIdAndUpdate(
            req.params.id,
            { $set: updateData },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedVehicle) {
            return res.status(404).json({ message: "Vehicle not found" })
        }

        res.status(200).json(updatedVehicle);
    }

    catch (err) {
        next(err);
    }
}

const deleteVehicle = async (req, res, next) => {
    try {
        const activeService = await Service.findOne({
            vehicle: req.params.id,
            status: { $in: ["requested", "assigned", "in_progress"] }
        });

        if (activeService) {
            return next(
                createError(
                    400,
                    "Cannot delete vehicle with active service requests"
                )
            );
        }

        const deletedVehicle = await Vehicle.findByIdAndUpdate(
            req.params.id,
            { $set: { isActive: false } },
            { new: true }
        );

        if (!deletedVehicle) {
            return next(createError(404, "Vehicle not found"));
        }

        res.status(200).json({
            message: "Vehicle deleted successfully",
            vehicle: deletedVehicle
        });

    } catch (err) {
        next(err);
    }
};

const restoreVehicle = async (req, res, next) => {
    try {
        const restoredVehicle = await Vehicle.findByIdAndUpdate(req.params.id,
            { $set: { isActive: true } },
            { new: true }
        );

        if (!restoredVehicle) {
            return res.status(404).json({ message: "Vehicle not found" });
        }

        res.status(200).json({
            message: "Vehicle is restored successfully",
            vehicle: restoredVehicle
        });
    }

    catch (err) {
        next(err);
    }
}

const getSpecificVehicle = async (req, res, next) => {
    try {
        const vehicle = await Vehicle.findOne({
            _id: req.params.id,
            isActive: true
        });

        if (!vehicle) {
            return res.status(404).json({ message: "Vehicle not found" });
        }

        res.status(200).json(vehicle);
    }

    catch (err) {
        next(err);
    }
}

const getAllVehicles = async (req, res, next) => {
    try {
        let vehicles;
        
        if(req.user.role === 'admin'){
            vehicles = await Vehicle.find();
        }

        else{
            vehicles = await Vehicle.find({
                owner: req.user.id,
                isActive: true
            });
        }

        res.status(200).json(vehicles);
    }
    catch (err) {
        next(err);
    }
}

module.exports = { registerVehicle, updateVehicle, deleteVehicle, restoreVehicle, getSpecificVehicle, getAllVehicles };