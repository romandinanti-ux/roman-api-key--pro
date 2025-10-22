import mongoose from "mongoose";

const ApiKeySchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    unique: true,
  },
  owner: {
    type: String,
    default: "anonymous",
  },
  active: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Cegah error OverwriteModelError
const ApiKey = mongoose.models.ApiKey || mongoose.model("ApiKey", ApiKeySchema);

export default ApiKey;
