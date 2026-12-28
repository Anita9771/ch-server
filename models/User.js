const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },    
  lastName: { type: String, required: true },     
  email: { type: String, required: true, unique: true },
  phoneNumber: { type: String, required: true },  
  dateOfBirth: { type: Date, required: true },    
  address: { type: String, required: true }, 
  city: { type: String, required: true },
  state: { type: String, required: true },
  zipCode: { type: String, required: true },
  ssnLast4: { type: String, required: true }, 
  password: { type: String, required: true },
  role: { type: String, default: "user" }, 
  isApproved: { type: Boolean, default: false },
  balance: { type: Number, default: 0 },
  isAdmin: { type: Boolean, default: false },
  category: { type: String, enum: ['gold', 'silver', 'platinum', ''], default: '' },
  isBlocked: { type: Boolean, default: false },
  resetToken: { type: String },
resetTokenExpires: { type: Date },
 crypto: {
    btc: { type: Number, default: 0 },
    eth: { type: Number, default: 0 },
    usdt: { type: Number, default: 0 },
  },

  // createdAt: { type: Date },
}, { timestamps: true });  // <-- Add this option here

// Hash plaintext passwords on save. Skip values that are already bcrypt hashes
// so register/reset (which hash before save) are not hashed a second time.
userSchema.pre("save", async function (next) {
  try {
    if (!this.isModified("password")) return next();
    if (typeof this.password === "string" && /^\$2[aby]\$\d{2}\$/.test(this.password)) {
      return next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

module.exports = mongoose.model("User", userSchema);
