import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },

  description: {
    type: String,
    default: "",
  },
  category: {
  type: String,
  enum: ["daily", "weekly", "monthly"],
  required: true,
},


  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,     // IMPORTANT
  },

  assignedToName: {
    type: String,
    default: "",       // IMPORTANT
  },

  frequency: {
    type: String,
    enum: ["daily", "weekly", "monthly"],
    required: true,
  },

  status: {
    type: String,
    enum: ["pending", "completed"],
    default: "pending",
  },

  completionDate: {
    type: Date,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("Task", taskSchema);
