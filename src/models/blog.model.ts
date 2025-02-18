import * as mongoose from 'mongoose';

import { STATUS } from '_app/enums';
import { Blog } from '_app/interfaces';

const blogSchema = new mongoose.Schema(
  {
    title: String,
    content: String,
    categories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'blog_category' }],
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'admin' },
    path: String,
    metaData: {
      title: String,
      description: String,
      image: String,
      path: String,
      keywords: String,
    },
    status: { type: String, default: STATUS.ACTIVE },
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

blogSchema.set('timestamps', true);

blogSchema.index({ title: 1, status: 1, categories: 1 });
blogSchema.index({ path: 1 });

const blogModel = mongoose.model<Blog & mongoose.Document>('blog', blogSchema);

// blogModel.createIndexes();

export default blogModel;
