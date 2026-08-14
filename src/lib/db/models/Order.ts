import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IOrder extends Document {
  orderId: string;
  citizenId: string;
  citizenName: string;
  phone: string;
  cardType: 'free' | 'standard' | 'wristband' | 'premium';
  price: number;
  deliveryAddress: string;
  city: string;
  state: string;
  pincode: string;
  status: 'ordered' | 'programmed' | 'shipped' | 'delivered';
  statusStep: number;
  estimatedDelivery?: Date;
  deliveredAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema = new Schema<IOrder>(
  {
    orderId: { type: String, required: true, unique: true, index: true },
    citizenId: { type: String, required: true, index: true },
    citizenName: { type: String, required: true },
    phone: { type: String, required: true },
    cardType: {
      type: String,
      enum: ['free', 'standard', 'wristband', 'premium'],
      default: 'free',
    },
    price: { type: Number, default: 0 },
    deliveryAddress: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    status: {
      type: String,
      enum: ['ordered', 'programmed', 'shipped', 'delivered'],
      default: 'ordered',
    },
    statusStep: { type: Number, default: 0 },
    estimatedDelivery: { type: Date },
    deliveredAt: { type: Date },
  },
  {
    collection: 'orders',
    strict: false,
    timestamps: true,
  }
);

export const Order: Model<IOrder> =
  mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema);
