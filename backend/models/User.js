import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
    },

    passwordHash: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["admin", "user"],
      default: "user",
    },

    post: { type: String, default: "" },        // ✔ Added
    department: { type: String, default: "" },  // ✔ Added
  },
  { timestamps: true }
);

export default mongoose.model("User", UserSchema);
