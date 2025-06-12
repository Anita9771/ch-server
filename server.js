const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");



dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const authRoutes = require("./routes/auth");
app.use("/api/auth", authRoutes);

const adminRoutes = require("./routes/admin");
app.use("/api/admin", adminRoutes);

const adminCreditRoutes = require('./routes/adminCredits');
app.use("/api/admin", adminCreditRoutes);

const adminCryptoRoutes = require('./routes/adminCrypto');
app.use("/api/admin", adminCryptoRoutes);


// const transactionRoutes = require("./routes/transactions");
// app.use("/api/transactions", transactionRoutes);

const transactionRoutes = require("./routes/transactions");
app.use("/api/transactions", transactionRoutes);


const userRoutes = require("./routes/user");
app.use("/api/user", userRoutes);

const accountRoutes = require("./routes/account");
app.use("/api/account", accountRoutes);

const userCryptoRoutes = require("./routes/userCrypto");
app.use("/api/user", userCryptoRoutes);

app.get("/", (req, res) => {
  res.send("API is running...");
});

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log("Connected to MongoDB");
  app.listen(5000, () => console.log("Server started on http://localhost:5000"));
})
.catch((err) => console.error("MongoDB error:", err));