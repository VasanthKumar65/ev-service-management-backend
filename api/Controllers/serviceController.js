const Service = require('../models/Service')
const Vehicle = require('../models/Vehicles')
const createError = require('../utils/error')

const createServiceRequest = async (req, res, next) => {
    try {
        const vehicle = await Vehicle.findOne({
            _id: req.body.vehicle,
            owner: req.user.id,
            isActive: true
        });

        if (!vehicle) {
            return next(createError(404, "Vehicle not found or not owned by user"));
        }

        const existingService = await Service.findOne({
            vehicle: vehicle._id,
            status: { $in: ["requested", "assigned", "in_progress"] }
        })

        if (existingService) {
            return next(createError(400, "An active service request already exists for this vehicle"));
        }

        const today = new Date();
        const isUnderWarranty = vehicle.warrantyValidTill && vehicle.warrantyValidTill >= today;

        const service = await Service.create({
            customer: req.user.id,
            vehicle: vehicle._id,
            serviceTypes: req.body.serviceTypes,
            problemDescription: req.body.problemDescription,
            preferredServiceDate: req.body.preferredServiceDate,
            isUnderWarranty
        });

        res.status(201).json(service);
    }

    catch (err) {
        next(err);
    }
}

const updateServiceRequest = async (req, res, next) => {
    try {
        const service = await Service.findOne({
            _id: req.params.id,
            customer: req.user.id
        });

        if (!service) {
            return next(createError(404, "Service request not found"));
        }

        if (service.status !== "requested") {
            return next(createError(400, "Service request cannot be updated after assignment"));
        }

        const { serviceTypes, problemDescription, preferredServiceDate } = req.body;

        if (serviceTypes) {
            if (serviceTypes.length === 0) {
                return next(
                    createError(400, "At least one service type is required")
                );
            }
            service.serviceTypes = serviceTypes;
        }

        if (problemDescription) {
            service.problemDescription = problemDescription;
        }

        if (preferredServiceDate) {
            service.preferredServiceDate = preferredServiceDate;
        }

        await service.save();
        res.status(200).json(service);
    }

    catch (err) {
        next(err);
    }
}

const cancelServiceRequest = async (req, res, next) => {
    try {
        const service = await Service.findOne({
            _id: req.params.id,
            customer: req.user.id
        });

        if (!service) {
            return next(createError(404, "Service request not found"));
        }

        if (service.status !== "requested") {
            return next(createError(400, "Service cannot be cancelled after technician assignment"));
        }

        service.status = "closed";
        service.cancelledAt = new Date();
        service.cancellationReason = req.body.reason || "Cancelled by customer";

        await service.save();

        res.status(200).json({
            message: "Service request cancelled successfully",
            service
        })
    }

    catch (err) {
        next(err);
    }
}

const getMyServices = async (req, res, next) => {
    try {
        const services = await Service.find({ customer: req.user.id })
            .populate('vehicle', 'vehicleNumber modelName')
            .populate('assignedTechnician', 'name email');
        res.status(200).json(services);
    }
    catch (err) {
        next(err);
    }
}

const getAssignedServices = async (req, res, next) => {
    try {
        const services = await Service.find({ assignedTechnician: req.user.id })
            .populate('vehicle', 'vehicleNumber modelName')
            .populate('customer', 'name email');

        res.status(200).json(services);
    }

    catch (err) {
        next(err);
    }
}

const updateServiceStatus = async (req, res, next) => {
    try {
        const { status } = req.body;

        const allowedTransitions = {
            requested: ["assigned"],
            assigned: ["in_progress"],
            in_progress: ["completed"],
            completed: ["closed"]
        };

        const SERVICE_COSTS = {
            battery: 3000,
            motor: 5000,
            software: 1500,
            general: 1000
        };

        const service = await Service.findOne({
            _id: req.params.id,
            ...(req.user.role === "technician" && { assignedTechnician: req.user.id })
        });
        
        if (!service) {
            return next(createError(404, "Service not found or not assigned to you"));
        }

        const currentStatus = service.status;

        if (!allowedTransitions[currentStatus]?.includes(status)) {
            return next(
                createError(
                    400,
                    `Invalid status transition from '${currentStatus}' to '${status}'`
                )
            );
        }

        service.status = status;

        if (status === "in_progress") {
            if (service.isUnderWarranty) {
                service.estimatedCost = 0;
            } else {
                service.estimatedCost = service.serviceTypes.reduce(
                    (total, type) => total + (SERVICE_COSTS[type] || 0),
                    0
                );
            }
        }

        if (status === "completed") {
            service.completionDate = new Date();
            service.finalCost = service.isUnderWarranty ? 0 : req.body.finalCost;
            service.batteryReport = req.body.batteryReport;
        }

        await service.save();
        res.status(200).json(service);
    } catch (err) {
        next(err);
    }
};


const getAllServices = async (req, res, next) => {
    try {
        const services = await Service.find()
            .populate('customer', 'name email')
            .populate('vehicle', 'vehicleNumber modelName')
            .populate('assignedTechnician', 'name email');

        res.status(200).json(services);
    }

    catch (err) {
        next(err);
    }
}

module.exports = {
    createServiceRequest,
    updateServiceRequest,
    cancelServiceRequest,
    getMyServices,
    getAssignedServices,
    updateServiceStatus,
    getAllServices
};