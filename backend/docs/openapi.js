export const openApiSpec = {
  openapi: "3.0.0",
  info: {
    title: "Honey Chain REST API",
    version: "1.3.0",
    description: "Decentralized Honey Batch Traceability, IoT Smart Hive Telemetry & AI Analytics API"
  },
  servers: [
    { url: "http://localhost:5000", description: "Local Unified Server" }
  ],
  paths: {
    "/api/health": {
      get: {
        summary: "System Healthcheck",
        description: "Returns operational status of API, persistence engine, and AI proxy target",
        responses: {
          "200": { description: "System operational" }
        }
      }
    },
    "/api/verify/{batchId}": {
      get: {
        summary: "Consumer Batch Verification",
        description: "Zero-login endpoint to verify cryptographic authenticity of a honey batch",
        parameters: [
          { name: "batchId", in: "path", required: true, schema: { type: "string" } }
        ],
        responses: {
          "200": { description: "Batch authenticity verified (MATCH or MISMATCH)" },
          "404": { description: "Batch not found" }
        }
      }
    },
    "/api/hives": {
      get: {
        summary: "List Smart Hives",
        description: "Retrieves all smart hives, status, and latest telemetry",
        responses: {
          "200": { description: "List of hives" }
        }
      },
      post: {
        summary: "Register Smart Hive",
        description: "Creates and pairs a new smart hive with an IoT ESP32 unit",
        responses: {
          "201": { description: "Hive registered" }
        }
      }
    },
    "/api/sensors": {
      post: {
        summary: "Ingest IoT Telemetry",
        description: "Ingests environmental and weight telemetry from ESP32 nodes",
        responses: {
          "200": { description: "Telemetry recorded and threshold rules evaluated" }
        }
      }
    },
    "/api/sensors/stream": {
      get: {
        summary: "Real-Time Telemetry Stream",
        description: "Server-Sent Events (SSE) live push stream",
        responses: {
          "200": { description: "SSE stream connection opened" }
        }
      }
    },
    "/api/batches": {
      get: {
        summary: "List Honey Batches",
        description: "Retrieves registered batches and blockchain anchor receipts",
        responses: {
          "200": { description: "List of batches" }
        }
      },
      post: {
        summary: "Create Honey Batch",
        description: "Computes canonical SHA-256 hash, anchors to EVM ledger, and issues QR code",
        responses: {
          "201": { description: "Batch registered on blockchain" }
        }
      }
    },
    "/api/ai/hive-health/{hiveId}": {
      get: {
        summary: "AI Hive Health Inference",
        description: "Queries Python FastAPI microservice for colony thermoregulation score",
        parameters: [
          { name: "hiveId", in: "path", required: true, schema: { type: "string" } }
        ],
        responses: {
          "200": { description: "Colony health score and status" }
        }
      }
    },
    "/api/ai/production/{hiveId}": {
      get: {
        summary: "AI Honey Production Prediction",
        description: "Forecasting next harvest yield in kg and seasonal trend",
        parameters: [
          { name: "hiveId", in: "path", required: true, schema: { type: "string" } }
        ],
        responses: {
          "200": { description: "Expected harvest yield and confidence" }
        }
      }
    },
    "/api/alerts": {
      get: {
        summary: "List Apiary Alerts",
        description: "Returns unresolved threshold and anomaly alerts",
        responses: {
          "200": { description: "List of alerts" }
        }
      }
    }
  }
};

export function renderSwaggerHtml(specUrl = "/api/openapi.json") {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Honey Chain API - Interactive Swagger UI</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui.css" />
  <style>
    body { margin: 0; background: #fafafa; font-family: sans-serif; }
    .topbar { display: none; }
  </style>
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui-bundle.js"></script>
  <script>
    window.onload = () => {
      window.ui = SwaggerUIBundle({
        url: '${specUrl}',
        dom_id: '#swagger-ui',
        deepLinking: true,
        presets: [
          SwaggerUIBundle.presets.apis,
          SwaggerUIBundle.SwaggerUIStandalonePreset
        ],
        layout: "BaseLayout"
      });
    };
  </script>
</body>
</html>`;
}
