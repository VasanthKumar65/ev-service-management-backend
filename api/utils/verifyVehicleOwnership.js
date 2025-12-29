const Vehicle = require('../models/Vehicles');
const createError = require('./error');

const verifyVehicleOwner = async (req, res, next) => {
    try {
        const vehicle = await Vehicle.findOne({
            _id: req.params.id,
            isActive: true
        });

        if (!vehicle) {
            return next(createError(404, "Vehicle not found"));
        }

        if (vehicle.owner.toString() !== req.user.id && req.user.role !== 'admin') {
            return next(createError(403, "You are not authorized for this vehicle"));
        }
        
        next();

    }

    catch(err){
        next(err);
    }
};

module.exports = verifyVehicleOwner;