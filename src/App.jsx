import { useState } from "react";
import "./App.css";

import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

function App() {
  const [awb, setAwb] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const trackShipment = async () => {
    if (!awb.trim()) return;

    setLoading(true);

    try {
      const response = await fetch(
        `/api/track?awb=${encodeURIComponent(awb)}`
      );

      const json = await response.json();

      setData(json);
    } catch (error) {
      setData({
        success: false,
        error: error.message,
      });
    }

    setLoading(false);
  };

  const copyJson = async () => {
    if (!data) return;

    await navigator.clipboard.writeText(
      JSON.stringify(data, null, 2)
    );

    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  return (
    <div className="app-container">
      <h1 className="app-title">
        Courier Tracker
      </h1>

      <div className="search-card">
        <div className="search-row">
          <input
            className="search-input"
            value={awb}
            onChange={(e) => setAwb(e.target.value)}
            placeholder="Enter AWB Number"
          />

          <button
            className="fetch-btn"
            onClick={trackShipment}
            disabled={loading}
          >
            {loading ? "Loading..." : "Track"}
          </button>
        </div>
      </div>

      {data && (
        <>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginBottom: "10px",
            }}
          >
            <button
              className="fetch-btn"
              onClick={copyJson}
            >
              {copied
                ? "Copied ✓"
                : "Copy JSON"}
            </button>
          </div>

          <div className="response-card">
            <SyntaxHighlighter
              language="json"
              style={oneDark}
              wrapLongLines
              customStyle={{
                margin: 0,
                borderRadius: "12px",
                maxHeight: "700px",
              }}
            >
              {JSON.stringify(data, null, 2)}
            </SyntaxHighlighter>
          </div>
        </>
      )}
    </div>
  );
}

export default App;

