# ReconX – Smart Payment Reconciliation System

ReconX is a web-based payment reconciliation application that compares bank transaction records with payment transaction records and identifies discrepancies automatically.

It helps users verify transactions, detect mismatches, and identify missing or duplicate records through a simple and user-friendly dashboard.

## Live Demo

**Frontend:** [ReconX Live Demo](https://reconx1.vercel.app/)

**Backend Health Check:** [ReconX Backend](https://reconx-n0mr.onrender.com/api/health)

## Screenshots

### 1. Main Dashboard
An overview of the ReconX application and its reconciliation interface.

![ReconX Dashboard](screenshots/01-dashboard.png)

### 2. CSV File Upload Interface
Upload bank transaction and payment transaction CSV files.

![CSV File Upload](screenshots/02-file-upload.png)

### 3. Reconciliation Processing
Processing and comparing the uploaded transaction records.

![Reconciliation Processing](screenshots/03-processing.png)

### 4. Reconciliation Summary
A summary of matched, mismatched and missing transactions.

![Reconciliation Summary](screenshots/04-summary.png)

### 5. Transaction Comparison
Comparing transaction IDs and amounts between bank and payment records.

![Transaction Comparison](screenshots/05-transaction-comparison.png)

### 6. Missing and Duplicate Transactions
Identifying discrepancies and missing or duplicate transaction records.

![Discrepancy Detection](screenshots/06-discrepancies.png)

## Features

- Upload bank transaction CSV files.
- Upload payment transaction CSV files.
- Automatically compare transaction IDs and amounts.
- Identify matched transactions.
- Detect amount mismatches.
- Find transactions missing from either file.
- Identify duplicate transactions.
- Display reconciliation results through an interactive dashboard.

## Technologies Used

### Frontend
- React.js
- JavaScript
- CSS
- Vite

### Backend
- Node.js
- Express.js
- Multer
- CSV Parser

## How It Works

1. Upload the bank transaction CSV file.
2. Upload the payment transaction CSV file.
3. Click the **Reconcile** button.
4. The backend processes both CSV files.
5. ReconX compares transaction IDs and amounts.
6. The dashboard displays matched transactions and discrepancies.

## Sample Test Results

| Reconciliation Category | Result |
|---|---:|
| Matched Transactions | 2 |
| Amount Mismatches | 1 |
| Missing in Payment | 1 |
| Missing in Bank | 1 |
| Duplicates | 0 |

## Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/Saloni-saini2501/ReconX.git
```

### 2. Open the project folder

```bash
cd ReconX
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the frontend

```bash
npm run dev
```

The backend is maintained separately and must also be started for local reconciliation.

## Project Objective

The objective of ReconX is to simplify financial transaction verification by reducing manual comparison and helping users identify discrepancies efficiently.

---

**Developed by:** Saloni

**GitHub:** [Saloni-saini2501](https://github.com/Saloni-saini2501)
