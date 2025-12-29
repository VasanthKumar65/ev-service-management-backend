const User = require('../models/User');
const Vehicle = require('../models/Vehicles');
const Service = require('../models/Service');

const getAllActiveUsers = async (req, res, next) => {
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

const getAllUsers = async (req, res, next) => {
    try {
        const users = await User.find();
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

const getAllActiveVehicles = async (req, res, next) => {
    try {
        const vehicles = await Vehicle.find({ isActive: true });

        res.status(200).json(vehicles);
    }
    catch (err) {
        next(err);
    }
}

const getAllVehicles = async (req, res, next) => {
    try {
        const vehicles = await Vehicle.find();

        res.status(200).json(vehicles);
    }
    catch (err) {
        next(err);
    }
}

const assignTechnician = async (req, res, next) => {
    try {
        const service = await Service.findById(req.params.id);

        if (!service) {
            return res.status(404).json({ message: "Service not found" });
        }

        // ✅ Allow assignment only if service is requested
        if (service.status !== "requested") {
            return res.status(400).json({
                message: "Only requested services can be assigned"
            });
        }

        const technician = await User.findOne({
            _id: req.body.technicianId,   // ✅ fixed typo
            role: "technician",
            isActive: true
        });

        if (!technician) {
            return res.status(404).json({ message: "Technician not found" });
        }

        const technicianSkills = technician.specializations || [];
        const requiredServices = service.serviceTypes || [];

        const isQualified = requiredServices.every(type =>
            technicianSkills.includes(type)
        );

        if (!isQualified) {
            return res.status(400).json({
                message: "Technician is not qualified for all requested service types"
            });
        }

        service.assignedTechnician = technician._id;
        service.status = "assigned";

        await service.save();
        res.status(200).json(service);

    } catch (err) {
        next(err);
    }
};


const promoteToTechnician = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        role: "technician",
        specializations: req.body.specializations || []
      },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "User promoted to technician successfully",
      user
    });
  } catch (err) {
    next(err);
  }
};


module.exports = {
    getAllUsers, 
    getAllActiveUsers, 
    getAllVehicles, 
    getAllActiveVehicles,
    assignTechnician,
    promoteToTechnician
}