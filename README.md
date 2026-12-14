# 💊 MediStock Management System — Medical & Pharmacy Inventory Platform

## Private Collaborative Group Project — Full-Stack Medical Inventory & Stock Control System

A full-stack pharmacy and medical inventory management system developed as a collaborative team project to streamline medicine stock tracking, batch & expiry monitoring, supplier management, and dispensing workflows through a decoupled frontend and backend architecture.

The system combines:

- Dedicated backend application & database logic (`medistock_backend-main/`)
- Decoupled frontend web interface (`medistock_frontend-main/`) & UI design assets (`MediStockUI/`)
- Relational Entity-Relationship database architecture (`MediStock_ER.jpeg`) & system documentation (`FullDocuments/`)

---

# 📌 Project Overview

Managing pharmacy and hospital medical supplies manually often leads to critical operational risks due to:

- Unmonitored medicine stock levels causing sudden shortages of essential drugs
- Missed expiration dates resulting in financial loss and patient safety risks
- Disconnected supplier orders, batch records, and daily dispensing logs
- Lack of structured role-based access and centralized database visibility

This system digitizes medical inventory control by integrating a relational database schema (`MediStock_ER.jpeg`) with separated frontend and backend services.

The system architecture and documentation include:

- Entity-Relationship (ER) database schema (`MediStock_ER.jpeg`)
- Full-stack backend API & business logic (`medistock_backend-main/`)
- Frontend web interface (`medistock_frontend-main/`) & UI mockups (`MediStockUI/`)
- Complete project specifications & technical documentation (`FullDocuments/`)

---

# 🎯 Project Objectives

The objectives of this system are:

- Track real-time medicine stock levels, batch numbers, and quantities accurately
- Monitor medicine expiration dates and trigger low-stock / near-expiry alerts
- Streamline supplier records, purchase restocking, and dispensing transactions
- Implement a clean separation between frontend UI and backend API services
- Deliver a well-documented, collaborative software engineering solution

---

# 🧠 System & Database Architecture

## Decoupled Full-Stack & Relational ER Design

### Frontend + Backend + Relational Database (`MediStock_ER.jpeg`)

The system uses a separated frontend/backend architecture backed by a normalized relational schema because:

- Decouples user interface presentation (`medistock_frontend-main/`) from core inventory business logic (`medistock_backend-main/`)
- Enforces referential integrity across medicines, batches, suppliers, categories, and transactions (`MediStock_ER.jpeg`)
- Enables parallel team development across UI/UX (`MediStockUI/`), backend APIs, and documentation (`FullDocuments/`)
- Supports scalable inventory reporting and audit trails

---

# 🔍 Core System Modules & Features

The platform manages pharmacy and medical store operations across dedicated modules.

## Medicine & Batch Inventory Tracking

Includes:

- Medicine catalog management (generic name, brand, dosage form, category)
- Batch-level quantity tracking and unit pricing
- Automated stock deduction upon dispensing or sales
- Real-time availability search and filtering

---

## Expiry & Low-Stock Monitoring

Inventory health is continuously tracked to prevent waste and stockouts:

- Expiry date tracking per medicine batch
- Near-expiry warnings for proactive stock rotation (FEFO — First-Expired, First-Out)
- Minimum threshold alerts for low-stock reordering

---

## Supplier, Restocking & User Workflows

Administrative operations are structured for accountability:

- Supplier directory and purchase order restocking logs
- Role-based access for pharmacists, inventory managers, and administrators
- Transaction history and inventory audit summaries

---

# 🏗 System Architecture

```text
Pharmacist / Admin User
 ↓
Frontend Web Application (medistock_frontend-main/ & MediStockUI/)
 ↓
REST API Communication Layer
 ↓
Backend Application & Business Logic (medistock_backend-main/)
 ↓
Relational Database Schema (MediStock_ER.jpeg)
 ↓
Real-Time Stock Status, Expiry Alerts & Inventory Reports
```

---

# 🖥 User Interface & Design Assets

The user experience and frontend implementation are organized across:

## `MediStockUI/` & `medistock_frontend-main/`

The UI allows pharmacy staff and administrators to manage medical inventory effortlessly:

- Clean inventory dashboard with stock status indicators
- Medicine & batch entry forms with validation
- Quick search, category filtering, and expiry monitoring views
- Intuitive dispensing and restocking workflows

---

# ✨ Key System Features

## Inventory & Stock Control Panel

The user can manage:

- Medicine master records & categories
- Batch numbers, manufacturing dates & expiry dates
- Stock-in (restocking) and stock-out (dispensing) operations
- Supplier details & reorder thresholds

---

## Transaction & Validation Process

The application:

1. Receives inventory or dispensing action in the frontend (`medistock_frontend-main/`)
2. Sends validated request to the backend service (`medistock_backend-main/`)
3. Checks stock availability and batch expiry rules
4. Updates relational database tables (`MediStock_ER.jpeg`)
5. Returns updated stock counts and alert indicators to the UI

---

## Output

The application displays:

- Updated real-time medicine stock levels
- Low-stock and near-expiry warning indicators
- Detailed transaction and inventory summary records

---

# 🛠 Technology Stack

## Backend & API

- Backend Service Layer (`medistock_backend-main/`)
- RESTful API Architecture

## Frontend & UI/UX

- Frontend Web Application (`medistock_frontend-main/`)
- UI/UX Prototypes & Wireframes (`MediStockUI/`)

## Database & Documentation

- Relational Database Design (`MediStock_ER.jpeg`)
- Technical & System Documentation (`FullDocuments/`)

## Development Tools

- Visual Studio Code
- Git & GitHub (Collaborative Team Workflow)

---

# 📂 Project Structure

```text
MediStock-Management-System/
│
├── FullDocuments/
│     Complete system specifications, reports & project documentation
│
├── MediStockUI/
│     UI/UX design mockups, wireframes & interface assets
│
├── medistock_backend-main/
│     Backend server, API routes, models & database logic
│
├── medistock_frontend-main/
│     Frontend client application & user interface views
│
├── MediStock_ER.jpeg
│     Entity-Relationship (ER) database architecture diagram
│
├── .gitignore
│     Git ignore rules
│
└── README.md
```

---

# ⚙ Installation & Setup

## 1. Backend Setup

Navigate to the backend directory and install required dependencies:

```bash
cd medistock_backend-main
# Install dependencies (e.g., pip install -r requirements.txt or npm install based on backend runtime)
```

## 2. Frontend Setup

Navigate to the frontend directory and install required dependencies:

```bash
cd medistock_frontend-main
# Install dependencies and start the frontend development server
```

*(Refer to `FullDocuments/` for detailed environment configuration and database setup instructions.)*

---

# 🔄 System Workflow

```text
Medicine & Supplier Registration
        ↓
Batch & Expiry Date Entry
        ↓
Relational Database Storage (MediStock_ER.jpeg)
        ↓
Daily Dispensing & Restocking Operations
        ↓
Automated Low-Stock & Expiry Checks
        ↓
Real-Time Inventory Dashboard Output
```

---

# 📊 System Evaluation

The MediStock platform is evaluated using:

## Inventory Accuracy

Ensures real-time stock quantities remain synchronized across restocking and dispensing actions.

---

## Expiry & Alert Reliability

Verifies timely identification of near-expiry batches and low-stock items.

---

## Architectural Modularity

Maintains clean separation between UI design (`MediStockUI/`), frontend (`medistock_frontend-main/`), backend (`medistock_backend-main/`), and documentation (`FullDocuments/`).

---

# 🔐 Project Privacy & Collaboration

This is a **Private Collaborative Group Project**.

The source code, database diagrams, UI designs, and system documentation are maintained privately for academic and portfolio evaluation.

---

# 🚀 Future Improvements

Future upgrades:

- Barcode & QR code scanning for rapid medicine check-in and dispensing
- Automated supplier purchase order email generation
- AI-based seasonal medicine demand forecasting
- Multi-branch hospital pharmacy synchronization
- Cloud deployment with automated daily database backups

---

# 👨‍💻 Developed By

 Full-Stack Medical Inventory Management System — Contributed by <a href="https://github.com/Quantara-AI-Solutions"><strong>M.G.Ileesha Udari Sasmitha</strong></a>
````[cite: 17]
