
import { useState } from "react";
import "./App.css";

const API_URL = "https://reconx-n0mr.onrender.com";

function App() {
  const [bankFile, setBankFile] = useState(null);
  const [paymentFile, setPaymentFile] = useState(null);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  async function reconcile() {
    if (!bankFile || !paymentFile) {
      alert("Please upload both CSV files first.");
      return;
    }

    setLoading(true);
    setResults(null);

    try {
      const formData = new FormData();

      formData.append("bankFile", bankFile);
      formData.append("paymentFile", paymentFile);

      const response = await fetch(
        `${API_URL}/api/reconcile`,
        {
          method: "POST",
          body: formData,
        }
      );

      const responseText = await response.text();
      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error(
          "Backend returned an invalid response. Please check the API route."
        );
      }

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Reconciliation failed."
        );
      }

      const details = data.details;

      setResults({
        matched: details.matched || [],
        missingInPayment: details.missingInPayment || [],
        missingInBank: details.missingInBank || [],
        amountMismatch: details.amountMismatch || [],
        duplicates: [
          ...(details.duplicateIds?.bank || []),
          ...(details.duplicateIds?.payment || []),
        ],
        total:
          (details.matched || []).length +
          (details.missingInPayment || []).length +
          (details.missingInBank || []).length +
          (details.amountMismatch || []).length,
      });

    } catch (error) {
      console.error("Reconciliation error:", error);
      alert(error.message || "Something went wrong.");

    } finally {
      setLoading(false);
    }
  }

  const stats = results
    ? [
        { title: "Matched", value: results.matched.length },
        {
          title: "Missing in Payment",
          value: results.missingInPayment.length,
        },
        {
          title: "Missing in Bank",
          value: results.missingInBank.length,
        },
        {
          title: "Amount Mismatch",
          value: results.amountMismatch.length,
        },
        {
          title: "Duplicate IDs",
          value: results.duplicates.length,
        },
      ]
    : [];

  function downloadReport() {
    if (!results) return;

    const rows = [
      ["Category", "Transaction ID", "Bank Amount", "Payment Amount"],

      ...results.matched.map((r) => [
        "Matched",
        r.id,
        r.amount,
        r.amount,
      ]),

      ...results.missingInPayment.map((r) => [
        "Missing in Payment",
        r.id,
        r.amount,
        "",
      ]),

      ...results.missingInBank.map((r) => [
        "Missing in Bank",
        r.id,
        "",
        r.amount,
      ]),

      ...results.amountMismatch.map((r) => [
        "Amount Mismatch",
        r.id,
        r.bankAmount,
        r.paymentAmount,
      ]),
    ];

    const csv = rows
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "ReconX-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <h2 className="logo">
          Recon<span>X</span>
        </h2>

        <p className="nav-active">▦ Dashboard</p>
        <p>⇄ Reconciliation</p>
        <p>▤ Reports</p>
        <p>⚙ Settings</p>

        <div className="sidebar-bottom">
          Smart Finance. Clear Results.
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <h1>Dashboard</h1>
            <p>
              Welcome to your smart payment reconciliation workspace.
            </p>
          </div>

          <span className="status">
            ● System Ready
          </span>
        </header>

        <section className="welcome">
          <div>
            <h2>Payment Reconciliation</h2>
            <p>
              Compare bank and payment statements with ease.
            </p>
          </div>

          <span className="welcome-icon">⇄</span>
        </section>

        <section className="upload-section">
          <h2>Upload Statements</h2>

          <p className="muted">
            Select two CSV files to start reconciliation.
          </p>

          <div className="upload-grid">
            <label className="upload-card">
              <span className="upload-icon">▤</span>

              <h3>Bank Statement</h3>

              <p>
                {bankFile
                  ? bankFile.name
                  : "Choose bank CSV file"}
              </p>

              <input
                type="file"
                accept=".csv"
                onChange={(e) => {
                  setBankFile(e.target.files[0] || null);
                  setResults(null);
                }}
              />
            </label>

            <label className="upload-card">
              <span className="upload-icon">▥</span>

              <h3>Payment Statement</h3>

              <p>
                {paymentFile
                  ? paymentFile.name
                  : "Choose payment CSV file"}
              </p>

              <input
                type="file"
                accept=".csv"
                onChange={(e) => {
                  setPaymentFile(e.target.files[0] || null);
                  setResults(null);
                }}
              />
            </label>
          </div>

          <button
            className="reconcile-btn"
            onClick={reconcile}
            disabled={loading}
          >
            {loading
              ? "Processing..."
              : "⇄  Start Reconciliation"}
          </button>
        </section>

        {results && (
          <>
            <section className="stats-grid">
              {stats.map((stat) => (
                <div
                  className="stat-card"
                  key={stat.title}
                >
                  <p>{stat.title}</p>
                  <h2>{stat.value}</h2>
                </div>
              ))}
            </section>

            <section className="results-section">
              <div className="results-heading">
                <h2>Reconciliation Results</h2>

                <button
                  className="download-btn"
                  onClick={downloadReport}
                >
                  Download CSV Report
                </button>
              </div>

              <p className="muted">
                Total uploaded transaction rows: {results.total}
              </p>

              {[
                [
                  "Matched Transactions",
                  results.matched,
                ],
                [
                  "Missing in Payment Statement",
                  results.missingInPayment,
                ],
                [
                  "Missing in Bank Statement",
                  results.missingInBank,
                ],
                [
                  "Amount Mismatches",
                  results.amountMismatch,
                ],
              ].map(([heading, rows]) => (
                <div
                  className="table-block"
                  key={heading}
                >
                  <h3>{heading}</h3>

                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>Transaction ID</th>
                          <th>Bank Amount</th>
                          <th>Payment Amount</th>
                        </tr>
                      </thead>

                      <tbody>
                        {rows.length === 0 ? (
                          <tr>
                            <td colSpan="3">
                              No records found
                            </td>
                          </tr>
                        ) : (
                          rows.map((row, index) => (
                            <tr key={row.id || index}>
                              <td>{row.id}</td>

                              <td>
                                {heading ===
                                "Missing in Payment Statement"
                                  ? row.amount
                                  : heading ===
                                    "Missing in Bank Statement"
                                  ? "-"
                                  : row.bankAmount ??
                                    row.amount ??
                                    "-"}
                              </td>

                              <td>
                                {heading ===
                                "Missing in Bank Statement"
                                  ? row.amount
                                  : heading ===
                                    "Missing in Payment Statement"
                                  ? "-"
                                  : row.paymentAmount ??
                                    row.amount ??
                                    "-"}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </section>
          </>
        )}

        <footer>
          © 2026 ReconX | Smart Payment Reconciliation Platform
        </footer>
      </main>
    </div>
  );
}

export default App;
