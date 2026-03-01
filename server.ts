import express from "express";
import { createServer as createViteServer } from "vite";
import axios from "axios";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  const PESAPAL_CONSUMER_KEY = process.env.PESAPAL_CONSUMER_KEY;
  const PESAPAL_CONSUMER_SECRET = process.env.PESAPAL_CONSUMER_SECRET;
  const PESAPAL_BASE_URL = process.env.PESAPAL_BASE_URL || "https://cyb3r.pesapal.com/pesapalv3";
  const APP_URL = process.env.APP_URL;

  // Helper to get PesaPal Access Token
  async function getAccessToken() {
    try {
      const response = await axios.post(`${PESAPAL_BASE_URL}/api/Auth/RequestToken`, {
        consumer_key: PESAPAL_CONSUMER_KEY,
        consumer_secret: PESAPAL_CONSUMER_SECRET
      });
      return response.data.token;
    } catch (error: any) {
      console.error("Error getting PesaPal token:", error.response?.data || error.message);
      throw new Error("Failed to authenticate with PesaPal");
    }
  }

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Initiate PesaPal Payment
  app.post("/api/payments/pesapal/initiate", async (req, res) => {
    try {
      const { amount, email, phoneNumber, firstName, lastName } = req.body;
      const token = await getAccessToken();

      // 1. Register IPN if not already done (in a real app, you'd store this)
      // For this demo, we'll register it each time or assume it's set
      const ipnResponse = await axios.post(
        `${PESAPAL_BASE_URL}/api/URLSetup/RegisterIPN`,
        {
          url: `${APP_URL}/api/payments/pesapal/callback`,
          ipn_notification_type: "GET"
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      const ipn_id = ipnResponse.data.ipn_id;

      // 2. Submit Order
      const orderData = {
        id: `ORDER-${Date.now()}`,
        currency: "UGX",
        amount: amount,
        description: "Wallet Deposit",
        callback_url: `${APP_URL}/api/payments/pesapal/callback`,
        notification_id: ipn_id,
        billing_address: {
          email_address: email,
          phone_number: phoneNumber,
          first_name: firstName,
          last_name: lastName
        }
      };

      const orderResponse = await axios.post(
        `${PESAPAL_BASE_URL}/api/Transactions/SubmitOrderRequest`,
        orderData,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      res.json(orderResponse.data);
    } catch (error: any) {
      console.error("PesaPal Initiation Error:", error.response?.data || error.message);
      res.status(500).json({ error: error.message });
    }
  });

  // PesaPal Callback/IPN
  app.get("/api/payments/pesapal/callback", (req, res) => {
    const { OrderTrackingId, OrderMerchantReference } = req.query;
    console.log("PesaPal Callback received:", { OrderTrackingId, OrderMerchantReference });
    
    // In a real app, you would verify the transaction status here
    // and update the user's balance in the database.
    
    res.send(`
      <html>
        <body style="font-family: sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; background: #0f172a; color: white;">
          <h1 style="color: #10b981;">Payment Received!</h1>
          <p>Your transaction is being processed.</p>
          <p>Tracking ID: ${OrderTrackingId}</p>
          <button onclick="window.location.href='/'" style="background: #3b82f6; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; margin-top: 20px;">Return to App</button>
        </body>
      </html>
    `);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
