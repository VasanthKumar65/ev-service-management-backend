⚡ EV Service & Maintenance Management System – Backend API

A production-ready backend REST API for managing electric vehicle servicing operations, including users, vehicles, service requests, technicians, and administrators, with strict business rules, role-based access control, and warranty-aware pricing logic.

This project is designed to demonstrate real-world backend engineering, not just CRUD operations.

📌 Project Overview

Electric Vehicle service centers face complex challenges:

Different user roles with different permissions

Vehicles owned by customers

One service request per vehicle at a time

Technicians with specific skills

Warranty-based billing rules

Strict service workflows

This backend models all these constraints accurately and enforces them at the API level.

🧠 Core Design Principles

Clean architecture (Routes → Controllers → Models → Utils)

Separation of concerns

Defense-in-depth security

Real business logic enforcement

Scalable MongoDB schema design

Every rule exists to prevent invalid states and unauthorized access.

✨ Key Features (Complete Breakdown)
🔐 Authentication & Authorization
✔ JWT Authentication (Cookie-Based)

JWT stored in HTTP-only cookies

Protects against XSS attacks

Token includes user id and role

✔ Role-Based Access Control

Supported roles:

Customer

Technician

Admin

Each route is protected using middleware:

verifyToken

verifyUser

verifyAdmin

verifyVehicleOwnership

🔒 No route trusts client input blindly

👥 User Management
👤 Customer

Default role

Can:

Register vehicles

Create service requests

Update or cancel service requests (before assignment)

View service history

👨‍🔧 Technician

Promoted by admin

Has specializations

Can:

View assigned services

Update service status

Submit service reports

👑 Admin

Full system access

Can:

View all users, vehicles, services

Promote users to technicians

Assign technicians to services

❌ Users cannot self-promote

🚗 Vehicle Management
Features

Vehicle registration tied to owner

Ownership validation for all updates

Soft deletion using isActive

Admin override access

Strong Rules

❌ Vehicle cannot be deleted if it has an active service

❌ Users cannot access vehicles they don’t own

✔ Admin can view all vehicles

🛠️ Service Management (Core Module)
✔ Multiple Service Types

Each service request can include multiple service types:

battery

motor

software

general

Validated as a non-empty array.

✔ One Active Service per Vehicle

A vehicle cannot have more than one active service in:

requested | assigned | in_progress


This prevents:

Duplicate work

Conflicting technician assignments

🔄 Service Lifecycle Enforcement

Allowed transitions:

requested → assigned → in_progress → completed → closed


❌ Invalid transitions are blocked automatically.

Who Can Update Status?

Technician → Assigned services only

Admin → Any service

👨‍🔧 Technician Assignment Logic

Admin assigns technicians using skill matching:

Validation steps:

Service must be in requested state

Technician must:

Exist

Be active

Have required specializations

Technician must match all requested service types

❌ Partial matches are rejected

💰 Warranty-Aware Pricing
Under Warranty

Estimated cost = 0

Final cost = 0

Out of Warranty

Cost calculated per service type:

Service Type	Cost
Battery	₹3000
Motor	₹5000
Software	₹1500
General	₹1000

Costs are calculated automatically during service progress.

📊 Service Reports

Technicians can submit:

Battery SOC

Battery SOH

Temperature

Completion date

Final cost

Stored in structured format for analytics.

🗃️ Database Design
Optimized Indexes

{ vehicle, status } → fast active-service lookup

{ customer } → service history

{ assignedTechnician } → technician workload

{ status } → admin dashboards

✔ Designed for scalability.

📂 Project Structure
api/
├── Controllers/
│   ├── adminController.js
│   ├── authController.js
│   ├── serviceController.js
│   ├── userController.js
│   └── vehicleController.js
│
├── models/
│   ├── User.js
│   ├── Vehicles.js
│   └── Service.js
│
├── routes/
│   ├── auth.js
│   ├── user.js
│   ├── vehicles.js
│   ├── service.js
│   └── admin.js
│
├── utils/
│   ├── verifyToken.js
│   ├── verifyVehicleOwnership.js
│   └── error.js
│
├── index.js
└── .env

🌍 Environment Variables

Create a .env file:

MONGO=your_mongodb_connection_string
JWT_SECRET_KEY=your_secret_key
NODE_ENV=development

▶️ How to Run Locally
1️⃣ Install dependencies
npm install

2️⃣ Start server
npm start


Server runs on:

http://localhost:8800

🔗 API Endpoints
🔑 Authentication
POST /api/auth/register
POST /api/auth/login

👤 Users
PUT    /api/user/:id
DELETE /api/user/:id
PUT    /api/user/:id/restore
GET    /api/user/:id

🚗 Vehicles
POST   /api/vehicles
GET    /api/vehicles
GET    /api/vehicles/:id
PUT    /api/vehicles/:id
DELETE /api/vehicles/:id
PUT    /api/vehicles/:id/restore

🛠️ Services
POST   /api/service
PUT    /api/service/:id
PUT    /api/service/:id/cancel
PUT    /api/service/:id/status
GET    /api/service/my
GET    /api/service/assigned
GET    /api/service

👑 Admin
PUT  /api/admin/users/:id/promote
PUT  /api/admin/services/:id/assign
GET  /api/admin/users
GET  /api/admin/users/active
GET  /api/admin/vehicles
GET  /api/admin/vehicles/active

🧪 API Testing

Use Postman

Enable cookies

Login first to receive auth token

Test routes based on role

📬 Postman API Collection

This project provides a comprehensive Postman API Collection that documents and demonstrates all REST endpoints of the EV Service Management System.

The collection is intended to:

Enable quick API testing without a frontend

Serve as live API documentation

Demonstrate authentication, authorization, and role-based access control

Help contributors and reviewers understand request/response flows

📁 Collection Location

The Postman collection file is included in the repository at:

/postman
└── EV-Service-Management.postman_collection.json

📦 Included API Coverage

The Postman collection covers all major system functionalities, organized by feature modules.

🔐 Authentication

Register customer account

Login with JWT (stored as HTTP-only cookie)

👤 User Management

Update user profile

Soft delete user account

Restore user account (Admin only)

Fetch user details

🚗 Vehicle Management

Register a new vehicle

Update vehicle details

Soft delete vehicle

Restore vehicle (Admin only)

Fetch all vehicles owned by user

Fetch specific vehicle (ownership enforced)

🛠️ Service Management

Create service request (supports multiple service types)

Prevent duplicate active service requests for the same vehicle

Update service request (only before technician assignment)

Cancel service request

Fetch customer service history

Fetch technician-assigned services

Update service status with strict lifecycle validation

Automatic cost calculation based on warranty status

🧑‍🔧 Administrative Operations

Fetch all users / active users

Fetch all vehicles / active vehicles

Promote user to technician with specializations

Assign technician to service (skill-based validation)

Fetch all services in the system

🚀 How to Use the Collection
Step 1: Import the Collection

Open Postman

Click Import

Select the file:

postman/EV-Service-Management.postman_collection.json


Click Import

Step 2: Start the Backend Server

Ensure the backend server is running:

npm install
npm start


Server base URL:

http://localhost:8800

Step 3: Authentication Flow (Important)

Execute the Login request

On successful login:

JWT is stored automatically as an HTTP-only cookie

All subsequent authenticated requests will work without manual token handling

⚠️ No manual token copying is required.

🔑 Role-Based Testing Guide
Role	Accessible Operations
Customer	Vehicle management, service requests
Technician	Assigned services, status updates
Admin	Full system access

To fully test the system, create separate accounts for each role.

🧪 Recommended API Testing Order

Register & login as Customer

Register a Vehicle

Create a Service Request

Login as Admin

Promote a user to Technician

Assign technician to the service

Login as Technician

Update service status:

requested → assigned → in_progress → completed → closed

📌 Technical Notes

All endpoints require JWT authentication

Authorization is enforced via middleware

Soft deletes are used instead of hard deletes

Service lifecycle transitions are strictly validated

Warranty validity automatically affects service cost calculation

MongoDB indexes are used for performance optimization

📄 Postman Collection Format

Schema Version: Postman Collection v2.1

Compatible with all recent Postman versions

🚀 What Makes This Project Strong

✔ Not tutorial-style CRUD
✔ Real service-center logic
✔ Strict lifecycle enforcement
✔ Ownership & role security
✔ Scalable schema design
✔ Interview-ready backend architecture

🗣️ How to Explain This in Interviews

“I built a backend system for EV service management with JWT-based authentication, role-based access control, strict service lifecycle enforcement, technician skill matching, and warranty-aware pricing logic using Node.js and MongoDB.”

🔮 Future Enhancements

Payment gateway integration

Email/SMS notifications

Admin analytics dashboard

Technician performance metrics

React frontend

👨‍💻 Author

Vasanth Kumar Reddy P
Amrita School of Engineering, Bengaluru - India

📜 License

MIT License