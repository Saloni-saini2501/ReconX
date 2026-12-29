
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const csv = require("csv-parser");
const { Readable } = require("stream");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }
});

function parseCSV(buffer) {
  return new Promise((resolve, reject) => {
    const rows = [];

    Readable.from(buffer)
      .pipe(csv())
      .on("data", (row) => rows.push(row))
      .on("end", () => resolve(rows))
      .on("error", reject);
  });
}

app.get("/", (req, res) => {
  res.json({
    message: "Welcome to ReconX API",
    status: "Backend running successfully"
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "ReconX server is healthy"
  });
});

app.post(
  "/api/reconcile",
  upload.fields([
    { name: "bankFile", maxCount: 1 },
    { name: "paymentFile", maxCount: 1 }
  ]),
  async (req, res) => {
    try {
      if (!req.files?.bankFile || !req.files?.paymentFile) {
        return res.status(400).json({
          success: false,
          message: "Please upload both CSV files."
        });
      }

      const bankRows = await parseCSV(req.files.bankFile[0].buffer);
      const paymentRows = await parseCSV(req.files.paymentFile[0].buffer);

      const getValue = (row, keys) => {
        const key = Object.keys(row).find((k) =>
          keys.includes(k.trim().toLowerCase())
        );
        return key ? row[key].trim() : "";
      };

      const prepare = (rows) =>
        rows.map((row) => ({
          id: getValue(row, ["transaction id", "transaction_id", "id", "txn id"]),
          amount: Number(getValue(row, ["amount", "transaction amount"]))
        })).filter((row) => row.id && Number.isFinite(row.amount));

      const bank = prepare(bankRows);
      const payment = prepare(paymentRows);

      if (!bank.length || !payment.length) {
        return res.status(400).json({
          success: false,
          message: "Both CSV files must contain Transaction ID and Amount columns with valid data."
        });
      }

      const bankMap = new Map();
      const paymentMap = new Map();
      const bankDuplicates = new Set();
      const paymentDuplicates = new Set();

      bank.forEach((row) => {
        if (bankMap.has(row.id)) bankDuplicates.add(row.id);
        else bankMap.set(row.id, row);
      });

      payment.forEach((row) => {
        if (paymentMap.has(row.id)) paymentDuplicates.add(row.id);
        else paymentMap.set(row.id, row);
      });

      const matched = [];
      const missingInPayment = [];
      const missingInBank = [];
      const amountMismatch = [];

      bankMap.forEach((row, id) => {
        const other = paymentMap.get(id);

        if (!other) {
          missingInPayment.push(row);
        } else if (row.amount !== other.amount) {
          amountMismatch.push({
            id,
            bankAmount: row.amount,
            paymentAmount: other.amount
          });
        } else {
          matched.push(row);
        }
      });

      paymentMap.forEach((row, id) => {
        if (!bankMap.has(id)) missingInBank.push(row);
      });

      res.json({
        success: true,
        summary: {
          matched: matched.length,
          missingInPayment: missingInPayment.length,
          missingInBank: missingInBank.length,
          amountMismatch: amountMismatch.length,
          duplicates: bankDuplicates.size + paymentDuplicates.size
        },
        details: {
          matched,
          missingInPayment,
          missingInBank,
          amountMismatch,
          duplicateIds: {
            bank: [...bankDuplicates],
            payment: [...paymentDuplicates]
          }
        }
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: "Unable to process the uploaded CSV files."
      });
    }
  }
);

app.listen(PORT, () => {
  console.log(`ReconX backend running at http://localhost:${PORT}`);
});
