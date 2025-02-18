import * as mongoose from 'mongoose';

import { BlogCategory } from '_app/interfaces';

const schema = new mongoose.Schema(
  {
    name: String,
    coverImageUrl: String,
    createdAt: Date,
    updatedAt: Date,
  },
  {
    toJSON: {
      virtuals: true,
      getters: true,
    },
  },
);

schema.set('timestamps', true);

schema.virtual('blogs', {
  ref: 'blog',
  localField: '_id',
  foreignField: 'categories',
});

// blogSchema.index({ name: "text", status: 1 });

const blogCategoryModel = mongoose.model<BlogCategory & mongoose.Document>('blog_category', schema);

export default blogCategoryModel;
