const mongoose = require("mongoose");
const crypto = require("crypto");

// Encryption key from .env
const SECRET_KEY = process.env.ENCRYPT_KEY; // must be 32 chars
const IV_LENGTH = 16;

// Encrypt function
const encrypt = (text) => {
  if (!text) return text;
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(
    "aes-256-cbc",
    Buffer.from(SECRET_KEY),
    iv,
  );
  let encrypted = cipher.update(text.toString());
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString("hex") + ":" + encrypted.toString("hex");
};

// Decrypt function
const decrypt = (text) => {
  if (!text) return text;
  if (!text.includes(":")) return text; // Return plain text if not encrypted
  try {
    const parts = text.split(":");
    const iv = Buffer.from(parts[0], "hex");
    const encryptedText = Buffer.from(parts[1], "hex");
    const decipher = crypto.createDecipheriv(
      "aes-256-cbc",
      Buffer.from(SECRET_KEY),
      iv,
    );
    let decrypted = decipher.update(encryptedText);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    return decrypted.toString();
  } catch (err) {
    console.error("Decryption error:", err.message);
    return text;
  }
};

const studentProfileSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  // Non-sensitive - stored as plain text
  full_name: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    default: "student",
  },
  department: {
    type: String,
    enum: ["CSE", "ECE", "ME"],
    required: true,
  },
  arrears: {
    type: Number,
    default: 0,
    min: 0,
  },
  // Sensitive fields - stored encrypted
  phone: {
    type: String,
  },
  address: {
    type: String,
  },
  aadhar_number: {
    type: String,
  },
  bank_account: {
    type: String,
  },
  cgpa: {
    type: String,
  },
  ai_lab_score: {
    type: String,
  },
  is_placement_eligible: {
    type: Boolean,
    default: false,
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
  updated_at: {
    type: Date,
    default: Date.now,
  },
});

// Encrypt before saving
studentProfileSchema.pre("save", function () {
  if (this.phone && !this.phone.includes(":")) this.phone = encrypt(this.phone);
  if (this.address && !this.address.includes(":"))
    this.address = encrypt(this.address);
  if (this.aadhar_number && !this.aadhar_number.includes(":"))
    this.aadhar_number = encrypt(this.aadhar_number);
  if (this.bank_account && !this.bank_account.includes(":"))
    this.bank_account = encrypt(this.bank_account);
  if (this.cgpa && !this.cgpa.includes(":")) this.cgpa = encrypt(this.cgpa);
  if (this.ai_lab_score && !this.ai_lab_score.includes(":"))
    this.ai_lab_score = encrypt(this.ai_lab_score);
});

// Decrypt method
studentProfileSchema.methods.getDecrypted = function () {
  return {
    user_id: this.user_id,
    full_name: this.full_name,
    role: this.role,
    department: this.department,
    arrears: this.arrears,
    phone: decrypt(this.phone),
    address: decrypt(this.address),
    aadhar_number: decrypt(this.aadhar_number),
    bank_account: decrypt(this.bank_account),
    cgpa: decrypt(this.cgpa),
    ai_lab_score: decrypt(this.ai_lab_score),
    is_placement_eligible: this.is_placement_eligible,
    created_at: this.created_at,
    updated_at: this.updated_at,
  };
};

module.exports = {
  mongoose: mongoose.model("StudentProfile", studentProfileSchema),
  encrypt,
  decrypt,
};
