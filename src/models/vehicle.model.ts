import mongoose, { Schema, Types } from "mongoose";

export type VehicleType =
  | "bike"
  | "auto"
  | "car"
  | "loading"
  | "truck";

export type VehicleStatus =
  | "pending"
  | "approved"
  | "rejected";

export interface IVehicle {
  owner: Types.ObjectId;

  type: VehicleType;
  number: string;
  vehicleModel: string;

  imageUrl?: string;
  baseFare?: number;
  pricePerKm?: number;
  waitingCharge?: number;

  status: VehicleStatus;
  rejectionReason?: string;

  isActive: boolean;

  // ✅ Location field added
  location?: {
    type: "Point";
    coordinates: [number, number]; // [longitude, latitude]
  };

  createdAt: Date;
  updatedAt: Date;
}

const VehicleSchema = new Schema<IVehicle>(
  {
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    type: {
      type: String,
      enum: ["bike", "auto", "car", "loading", "truck"],
      required: true,
    },

    number: {
      type: String,
      required: true,
      uppercase: true,
      unique: true,
    },

    vehicleModel: {
      type: String,
      required: true,
    },

    // 🔥 PRICING
    imageUrl: String,
    baseFare: Number,
    pricePerKm: Number,
    waitingCharge: Number,

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    rejectionReason: String,

    isActive: {
      type: Boolean,
      default: true,
    },

    // ✅ Location schema added
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number],
        default: [0, 0],
      },
    },
  },
  { timestamps: true }
);

// ✅ 2dsphere index for nearby vehicle search
VehicleSchema.index({ location: "2dsphere" });

const Vehicle =
  mongoose.models.Vehicle ||
  mongoose.model<IVehicle>("Vehicle", VehicleSchema);

export default Vehicle;