# ip-project-apr-26
Furniture Rental Manager (Mini Project)

# Furniture Rental Management System

## Overview

This project is a full-stack web application designed to manage furniture rentals. It allows users to manage inventory, create and track rentals, and monitor availability in real time.
The system focuses on rental operations while maintaining an organized furniture inventory.

---

## Features

### Furniture Management

* Add, update, and delete furniture items
* Track total and available quantity
* Categorize furniture (Sofa, Bed, Table, etc.)
* Set rental price and deposit

### Rental Management

* Create new rentals with customer and furniture details
* Track rental duration (start and end dates)
* Automatically calculate total rental cost
* Update rental status (active, returned, overdue)

### Real-Time Updates

* Integrated WebSocket support for live updates
* Automatic refresh on:

  * Furniture updates
  * Rental creation/return/cancellation

---

## Tech Stack

### Frontend

* React.js
* Axios (API calls)
* Socket.IO client

### Backend

* Node.js
* Express.js
* MongoDB with Mongoose
* Socket.IO

---

## Known Issues / Limitations

* Update functionality has partial issues due to field mismatches between frontend and backend (e.g., `quantity` vs `totalQuantity`)
* Some validation errors may occur during update operations
* Update and scheduled picking need to be fixed
* UI can be improved for better error handling and feedback

---

## Future Improvements

* Fix update form field alignment
* Add better validation and error messages
* Improve UI/UX design
* Add authentication and user roles
* Enhance reporting and analytics

---

## Conclusion

This project demonstrates the implementation of a full-stack rental management system with real-time capabilities. While some features require refinement, the core system successfully handles inventory and rental workflows.

Created by @Am-I-Sun,
And 2 other contributors.
