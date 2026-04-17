const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    content: { type: String },
    imageOrvideoUrl: { type: String },
    ContentType: { type: String, enum: ["image", "video", "text"] },
    reaction: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        emoji: String,
      },
    ],
    messageStatus: { type: string, default: "send" },
  },
  { timestaps: true },
);

const Messages = mongoose.model("Messages", messageSchema);

module.exports = Messages;
