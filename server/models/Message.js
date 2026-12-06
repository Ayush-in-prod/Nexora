import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    contractId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contract',
      required: true,
      index: true,
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },
    type: {
      type: String,
      enum: ['text', 'file', 'system'],
      default: 'text',
      index: true,
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true },
);

messageSchema.index({ contractId: 1, createdAt: -1 });
messageSchema.index({ contractId: 1, senderId: 1, isRead: 1 });

const Message = mongoose.model('Message', messageSchema);

export default Message;
