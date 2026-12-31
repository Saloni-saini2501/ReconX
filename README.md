# ReconX – Smart Payment Reconciliation Platform

ReconX is a web-based payment reconciliation platform designed to simplify the process of comparing bank and payment transaction records. It helps identify matching transactions, missing records and amount mismatches using uploaded CSV files.

## About the Project

Managing payment records manually can be time-consuming, especially when dealing with multiple transaction files. ReconX aims to make this process easier by providing a simple interface to upload and compare transaction data and review reconciliation results.

## Key Features

- **CSV File Processing:** Upload transaction records in CSV format.
- **Transaction Matching:** Compare transaction records to identify matching entries.
- **Mismatch Detection:** Identify missing transactions and amount differences.
- **Reconciliation Results:** View the results of the comparison in an organised format.
- **Report Generation:** Download reconciliation results as a CSV report.
- **User-Friendly Interface:** Simple web interface for managing the reconciliation process.

## Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| JavaScript | Application logic |
| Node.js | Backend runtime |
| Express.js | Backend API development |
| CSS | Interface styling |
| CSV | Transaction data processing |

## Project Structure

```text
ReconX/
│
├── client/
│   ├── public/
│   └── src/
│
├── server/
│   └── server files
│
└── README.md
```

*The structure above is illustrative; adjust it if your actual folders differ.*

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/Saloni-saini2501/ReconX.git
```

### 2. Open the Project

```bash
cd ReconX
```

### 3. Install Dependencies

Install the frontend dependencies:

```bash
cd client
npm install
```

Install the backend dependencies:

```bash
cd ../server
npm install
```

### 4. Run the Application

Start the backend using the start script configured in your server's `package.json`.

```bash
npm start
```

In a separate terminal, start the frontend:

```bash
cd client
npm run dev
```

Open the local URL displayed in your terminal.

## How It Works

1. Upload transaction records in CSV format.
2. The application processes the uploaded data.
3. Transaction records are compared to identify matching entries.
4. Missing records and amount mismatches are highlighted.
5. View and download the reconciliation results.

## Project Goals

- Reduce manual effort in transaction reconciliation.
- Make transaction discrepancies easier to identify.
- Present reconciliation results in an organised format.
- Provide a practical web-based solution for handling transaction data.

## Author

**Saloni Saini**

B.Tech – Information Technology  
National Institute of Technology Srinagar

- GitHub: [Saloni-saini2501](https://github.com/Saloni-saini2501)

---

*ReconX is an academic and portfolio project developed to explore full-stack web development and transaction data processing.*
