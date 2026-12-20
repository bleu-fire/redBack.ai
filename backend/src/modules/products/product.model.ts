import { Schema, model, Document, Types } from 'mongoose';

export type ProductCategory = 'field_gear' | 'safety_gear' | 'books' | 'optics' | 'pest_prevention';

export interface IProduct extends Document {
  name: string;
  category: ProductCategory;
  description: string;
  price: number;
  currency: string;
  url: string;
  imageUrl?: string;
  tags: string[];
  active: boolean;
}

const productSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['field_gear', 'safety_gear', 'books', 'optics', 'pest_prevention'],
      required: true,
      index: true,
    },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'USD' },
    url: { type: String, required: true },
    imageUrl: String,
    tags: { type: [String], default: [], index: true },
    active: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const Product = model<IProduct>('Product', productSchema);

export interface IUserInterest extends Document {
  userId: Types.ObjectId;
  tags: Map<string, number>;
  dismissed: Types.ObjectId[];
  clicked: Types.ObjectId[];
}

const userInterestSchema = new Schema<IUserInterest>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    tags: { type: Map, of: Number, default: {} },
    dismissed: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
    clicked: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
  },
  { timestamps: true }
);

export const UserInterest = model<IUserInterest>('UserInterest', userInterestSchema);
export default Product;
