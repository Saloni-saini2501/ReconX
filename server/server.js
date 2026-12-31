
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const csv = require("csv-parser");
const { Readable } = require("stream");

const app = express();

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024
  }
});

// Read uploaded CSV files
function parseCSV(buffer) {
  return new Promise((resolve, reject) => {
    const rows = [];

    Readable.from(buffer)
      .pipe(csv())
      .on("data", (row) => {
        rows.push(row);
      })
      .on("end", () => {
        resolve(rows);
      })
      .on("error", reject);
  });
}

// Backend home route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to ReconX API",
    status: "Backend running successfully"
  });
});

// Backend health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "ReconX server is healthy"
  });
});

// Payment reconciliation API
app.post(
  "/api/reconcile",
  upload.fields([
    {
      name: "bankFile",
      maxCount: 1
    },
    {
      name: "paymentFile",
      maxCount: 1
    }
  ]),
  async (req, res) => {
    try {
      // Check uploaded files
      if (
        !req.files?.bankFile ||
        !req.files?.paymentFile
      ) {
        return res.status(400).json({
          success: false,
          message: "Please upload both CSV files."
        });
      }

      // Parse CSV files
      const bankRows = await parseCSV(
        req.files.bankFile[0].buffer
      );

      const paymentRows = await parseCSV(
        req.files.paymentFile[0].buffer
      );

      // Extract transaction information
      const getValue = (row, keys) => {
        const key = Object.keys(row).find((k) =>
          keys.includes(k.trim().toLowerCase())
        );

        return key
          ? String(row[key] || "").trim()
          : "";
      };

      const prepare = (rows) => {
        return rows
          .map((row) => ({
            id: getValue(row, [
              "transaction id",
              "transaction_id",
              "id",
              "txn id"
            ]),
            amount: Number(
              getValue(row, [
                "amount",
                "transaction amount"
              ])
            )
          }))
          .filter(
            (row) =>
              row.id &&
              Number.isFinite(row.amount)
          );
      };

      const bank = prepare(bankRows);
      const payment = prepare(paymentRows);

      if (!bank.length || !payment.length) {
        return res.status(400).json({
          success: false,
          message:
            "Both CSV files must contain Transaction ID and Amount columns with valid data."
        });
      }

      // Create transaction maps
      const bankMap = new Map();
      const paymentMap = new Map();

      const bankDuplicates = new Set();
      const paymentDuplicates = new Set();

      bank.forEach((row) => {
        if (bankMap.has(row.id)) {
          bankDuplicates.add(row.id);
        } else {
          bankMap.set(row.id, row);
        }
      });

      payment.forEach((row) => {
        if (paymentMap.has(row.id)) {
          paymentDuplicates.add(row.id);
        } else {
          paymentMap.set(row.id, row);
        }
      });

      // Compare transactions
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
        if (!bankMap.has(id)) {
          missingInBank.push(row);
        }
      });

      // Send reconciliation results
      res.json({
        success: true,

        summary: {
          matched: matched.length,
          missingInPayment:
            missingInPayment.length,
          missingInBank:
            missingInBank.length,
          amountMismatch:
            amountMismatch.length,
          duplicates:
            bankDuplicates.size +
            paymentDuplicates.size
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
      console.error(
        "Reconciliation Error:",
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Unable to process the uploaded CSV files."
      });
    }
  }
);

// Start server
app.listen(PORT, "0.0.0.0", () => {
  console.log(
    `ReconX backend running on port ${PORT}`
  );
});
