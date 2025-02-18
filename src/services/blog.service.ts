import mongoose, { isObjectIdOrHexString } from 'mongoose';

import { BlogCategoryDto, BlogDto } from '_app/dtos';
import { STATUS } from '_app/enums';
import { AdminUser } from '_app/interfaces';
import { blogModel } from '_app/models';
import blogCategoryModel from '_app/models/blogCategory.model';

export class BlogService {
  public blog = blogModel;
  public blogCategory = blogCategoryModel;

  static _sharedInstance: BlogService = null;

  static getInstance() {
    if (!BlogService._sharedInstance) {
      BlogService._sharedInstance = new BlogService();
    }
    return BlogService._sharedInstance;
  }

  public async createBlog(blogData: BlogDto, currentUser: AdminUser) {
    const path = `${blogData.title
      .replace(/ /g, '-')
      .replace(/[^A-Za-z0-9-]/g, '')
      .toLowerCase()}-${new Date().getTime()}`;
    const blog = await this.blog.create({
      ...blogData,
      author: currentUser._id,
      path,
      metaData: {
        title: blogData.title,
        path,
        ...blogData.metaData,
      },
    });
    return blog;
  }

  public async getBlog(blogId: string, product?: string) {
    const query = isObjectIdOrHexString(blogId) ? { _id: new mongoose.Types.ObjectId(blogId) } : { path: blogId };
    const blog =
      product === 'admin'
        ? await this.blog.findOne(query)
        : await this.blog.findOne(query).populate(['author', 'categories']);
    return blog;
  }

  public async getBlogs(
    limit: number,
    page: number,
    skip: number,
    query: string | null,
    orderBy: string = 'createdAt',
    orderDirection: string = 'desc',
    product: string = 'public',
    categories: string[],
  ) {
    const filter: any = query
      ? {
          $or: [{ title: new RegExp(query, 'i') }],
        }
      : {};
    if (product !== 'admin') {
      filter.status = STATUS.ACTIVE;
    }
    if (categories?.length) {
      filter.categories = { $in: Array.isArray(categories) ? categories : [categories] };
    }

    const blogQuery =
      product === 'admin'
        ? this.blog.find(filter).skip(skip).limit(limit).populate('categories')
        : this.blog.find(filter).skip(skip).limit(limit).populate('categories').populate('author');
    blogQuery.sort({ [orderBy]: orderDirection === 'asc' ? 1 : -1 });
    const total = await this.blog.find().merge(blogQuery).skip(0).limit(null).countDocuments();
    const blogs = await blogQuery;
    return {
      data: blogs || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async updateBlog(blogId: string, blogData: BlogDto) {
    const existingBlog = await this.blog.findById(blogId);
    let path = existingBlog.path;
    if (existingBlog.title.trim() !== blogData.title.trim()) {
      path = `${blogData.title
        .replace(/ /g, '-')
        .replace(/[^A-Za-z0-9-]/g, '')
        .toLowerCase()}-${new Date().getTime()}`;
    }
    const blog = await this.blog.findByIdAndUpdate(
      blogId,
      {
        ...blogData,
        path,
        metaData: {
          ...blogData.metaData,
          title: blogData.title,
          path,
        },
      },
      { new: true },
    );
    blog.createdAt = (blogData.createdAt as unknown) as Date;
    await blog.save();
    return blog;
  }

  public async deleteBlog(blogId: string) {
    const blog = await this.blog.findByIdAndDelete(blogId);
    return blog;
  }

  public async getCategory(categoryId: string) {
    const category = await this.blogCategory.findById(categoryId);
    return category;
  }

  public async createCategory(categoryData: BlogCategoryDto) {
    const category = await this.blogCategory.create(categoryData);
    return category;
  }

  public async getCategories(
    limit: number,
    page: number,
    skip: number,
    query: string | null,
    orderBy?: string,
    product?: string,
  ) {
    const filter: any = query
      ? {
          $or: [{ name: new RegExp(query, 'i') }],
        }
      : {};

    const categoryQuery = this.blogCategory.find(filter).skip(skip).limit(limit);
    if (orderBy) {
      categoryQuery.sort({ name: 1 });
    } else {
      categoryQuery.sort({ createdAt: -1 });
    }
    const total = await this.blogCategory.find().merge(categoryQuery).skip(0).limit(null).countDocuments();
    const categories = await categoryQuery;
    return {
      data: categories || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async getCategoryBlogs(
    categoryId: string,
    limit: number,
    page: number,
    skip: number,
    query: string | null,
    orderBy?: string,
  ) {
    const filter = query ? { title: new RegExp(query, 'i'), categories: categoryId } : { categories: categoryId };
    const blogQuery = this.blog.find(filter).skip(skip).limit(limit).populate('author');
    if (orderBy) {
      blogQuery.sort({ title: 1 });
    } else {
      blogQuery.sort({ createdAt: -1 });
    }
    const total = await this.blog.find().merge(blogQuery).skip(0).limit(null).countDocuments();
    const blogs = await blogQuery.populate('categories');
    return {
      data: blogs || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async updateCategory(categoryId: string, categoryData: BlogCategoryDto) {
    const category = await this.blogCategory.findByIdAndUpdate(categoryId, categoryData, { new: true });
    return category;
  }

  public async deleteCategory(categoryId: string) {
    const category = await this.blogCategory.findByIdAndDelete(categoryId);
    return category;
  }

  public async getLatestBlogs() {
    const result = await this.blogCategory.find({}).populate([
      {
        path: 'blogs',
        perDocumentLimit: 1,
        options: { sort: { createdAt: -1 } },
        populate: [
          {
            path: 'author',
            select: { id: 1, username: 1, fullName: 1, firstName: 1, lastName: 1, photoUrl: 1 },
          },
          { path: 'categories' },
        ],
      },
    ]);
    return result;
  }

  public async getHighlightBlogs() {
    const result = await this.blog.aggregate([
      {
        $lookup: {
          from: 'tracks',
          as: 'visit',
          let: { blog_id: { $toString: '$_id' } },
          pipeline: [
            {
              $match: { $expr: { $eq: ['$endpoint', { $concat: ['/blogs/', '$$blog_id'] }] } },
            },
          ],
        },
      },
      {
        $lookup: {
          from: 'admins',
          localField: 'author',
          foreignField: '_id',
          as: 'author',
        },
      },
      { $unwind: '$author' },
      {
        $project: {
          _id: 0,
          visits: { $size: '$visit' },
          'author.username': 1,
          'author.id': '$author._id',
          'author.photoUrl': '$author.photoUrl',
          'author.country': '$author.country',
          'author.fullName': { $concat: ['$author.firstName', ' ', '$author.lastName'] },
          'author.firstName': 1,
          'author.lastName': 1,
          metaData: 1,
          title: 1,
          content: 1,
          path: 1,
          status: 1,
          createdAt: 1,
          updatedAt: 1,
          id: '$_id',
        },
      },
      {
        $sort: { visits: -1 },
      },
      {
        $limit: 10,
      },
    ]);
    return result;
  }
}
