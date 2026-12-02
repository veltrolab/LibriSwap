import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    displayName: {
      type: String,
      default: 'Collector',
      trim: true,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    photoURL: {
      type: String,
      default: '',
    },
    loyaltyPoints: {
      type: Number,
      default: 100,
    },
    location: {
      lat: Number,
      lng: Number,
      address: String,
    },
    wishlist: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Book',
      },
    ],
    isVerified: {
      type: Boolean,
      default: true,
    },
    otp: String,
    otpExpires: Date,
    resetOtp: String,
    resetOtpExpires: Date,
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_, ret) => {
        ret.id = ret._id.toString();
        ret.uid = ret._id.toString();
        delete ret.password;
        delete ret.otp;
        delete ret.otpExpires;
        delete ret.resetOtp;
        delete ret.resetOtpExpires;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export default mongoose.model('User', userSchema);
