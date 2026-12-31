
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const csv = require("csv-parser");
const { Readable } = require("stream");

const app = express();
const PORT = process.env.PORT || 5000;

// ---------------- CORS ----------------
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type"]
}));

app.use(express.json());

// ---------------- FILE UPLOAD ----------------
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (
      file.mimetype === "text/csv" ||
      file.originalname.toLowerCase().endsWith(".csv") ||
      file.mimetype === "application/vnd.ms-excel"
    ) {
      cb(null, true);
    } else {
      cb(new Error("Only CSV files are allowed."));
    }
  }
});

// ---------------- CSV PARSER ----------------
function parseCSV(buffer) {
  return new Promise((resolve, reject) => {
    const rows = [];

    Readable.from([buffer])
      .pipe(csv({
        mapHeaders: ({ header }) =>
          header.replace(/^\uFEFF/, "").trim().toLowerCase()
      }))
      .on("data", (row) => {
        rows.push(row);
      })
      .on("end", () => {
        resolve(rows);
      })
      .on("error", reject);
  });
}

// ---------------- HOME ROUTE ----------------
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to ReconX API",
    status: "Backend running successfully"
  });
});

// ---------------- HEALTH CHECK ----------------
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "ReconX server is healthy"
  });
});

// ---------------- RECONCILIATION API ----------------
app.post(
  "/api/reconcile",
  upload.fields([
    { name: "bankFile", maxCount: 1 },
    { name: "paymentFile", maxCount: 1 }
  ]),
  async (req, res) => {
    try {
      if (
        !req.files ||
        !req.files.bankFile ||
        !req.files.paymentFile
      ) {
        return res.status(400).json({
          success: false,
          message: "Please upload both CSV files."
        });
      }

      // Parse both CSV files
      const bankRows = await parseCSV(
        req.files.bankFile[0].buffer
      );

      const paymentRows = await parseCSV(
        req.files.paymentFile[0].buffer
      );

      // Get transaction values
      function getValue(row, keys) {
        for (const key of keys) {
          if (
            row[key] !== undefined &&
            String(row[key]).trim() !== ""
          ) {
            return String(row[key]).trim();
          }
        }
        return "";
      }

      // Prepare transaction data
      function prepare(rows) {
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
              ]).replace(/,/g, "")
            )
          }))
          .filter(
            (row) =>
              row.id &&
              Number.isFinite(row.amount)
          );
      }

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

      // Send results
      return res.status(200).json({
        success: true,

        summary: {
          matched: matched.length,
          missingInPayment: missingInPayment.length,
          missingInBank: missingInBank.length,
          amountMismatch: amountMismatch.length,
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
      console.error("Reconciliation Error:", error);

      return res.status(500).json({
        success: false,
        message: error.message ||
          "Unable to process uploaded CSV files."
      });
    }
  }
);

// ---------------- ERROR HANDLER ----------------
app.use((error, req, res, next) => {
  console.error("Server Error:", error.message);

  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,
      message: error.code === "LIMIT_FILE_SIZE"
        ? "File size must not exceed 5 MB."
        : error.message
    });
  }

  return res.status(400).json({
    success: false,
    message: error.message || "Something went wrong."
  });
});

// ---------------- START SERVER ----------------
app.listen(PORT, "0.0.0.0", () => {
  console.log(
    `ReconX backend running on port ${PORT}`
  );
});
