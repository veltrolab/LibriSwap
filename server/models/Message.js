import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    threadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Thread',
      required: true,
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_, ret) => {
        ret.id = ret._id.toString();
        if (ret.senderId && typeof ret.senderId === 'object') {
          ret.senderId = ret.senderId.toString();
        }
        delete ret.__v;
        return ret;
      },
    },
  }
);

export default mongoose.model('Message', messageSchema);
