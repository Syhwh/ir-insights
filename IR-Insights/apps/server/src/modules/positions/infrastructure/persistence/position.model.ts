import mongoose, { Schema, type Model, type InferSchemaType } from 'mongoose';

const positionSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
  },
  {
    timestamps: true,
  },
);

export type PositionDocument = InferSchemaType<typeof positionSchema>;
export const PositionModel: Model<PositionDocument> = mongoose.model<PositionDocument>(
  'Position',
  positionSchema,
);
