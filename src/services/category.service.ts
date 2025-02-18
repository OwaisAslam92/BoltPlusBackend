import { CategoryDto, SubCategoryDto } from '_app/dtos';
import { ChannelCategoryDto } from '_app/dtos/channelCategory.dto';
import { STATUS } from '_app/enums';
import { NotFoundException } from '_app/exceptions';
import {
  CategoryModel,
  SubCategoryModel,
  channelCategoryModel,
  channelModel,
  streamRecordModel,
  tagModel,
} from '_app/models';

import { TagService } from './tag.service';
import { UserService } from './user.service';

export class CategoryService {
  public category = channelCategoryModel;
  private tagServcie = TagService.getInstance();
  private userService = UserService.getInstance();

  static _sharedInstance: CategoryService = null;

  static getInstance() {
    if (!CategoryService._sharedInstance) {
      CategoryService._sharedInstance = new CategoryService();
    }
    return CategoryService._sharedInstance;
  }

  public async createCategory(categoryData: ChannelCategoryDto) {
    const total = await this.category.find().countDocuments();
    const category = await this.category.create({
      ...categoryData,
      order: total,
    });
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
          $or: [{ title: new RegExp(query, 'i') }],
        }
      : {};
    if (product !== 'admin') {
      filter.status = STATUS.ACTIVE;
    }
    const categoryQuery = this.category.find(filter).skip(skip).limit(limit);
    if (orderBy) {
      categoryQuery.sort({ order: -1 });
    } else {
      categoryQuery.sort({ order: 1 });
    }
    const total = await this.category.find().merge(categoryQuery).skip(0).limit(null).countDocuments();
    const categories = await categoryQuery;
    return {
      data: categories || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async updateCategory(categoryId: string, categoryData: ChannelCategoryDto) {
    const category = await this.category.findByIdAndUpdate(categoryId, categoryData, { new: true });
    return category;
  }

  public async updateCategoryOrder(categoryId: string, order: number) {
    const { order: originOrder } = await this.category.findById(categoryId);
    if (order === originOrder) {
      return true;
    }
    if (order < originOrder) {
      await this.category.updateMany(
        { _id: { $ne: categoryId }, $and: [{ order: { $gte: order } }, { order: { $lt: originOrder } }] },
        { $inc: { order: 1 } },
      );
    } else {
      await this.category.updateMany({ order: order }, { $set: { order: originOrder } });
    }

    await this.category.findByIdAndUpdate(categoryId, { order });
    return true;
  }

  public async deleteCategory(categoryId: string) {
    const category = await this.category.findByIdAndDelete(categoryId);
    return category;
  }

  public async getCategoriesV2({ admin }: any = {}) {
    const filter: any = !admin ? { status: STATUS.ACTIVE } : {};
    const categories = await CategoryModel.find(filter).populate('partner').sort({ order: 1 });
    return categories || [];
  }

  public async createCategoryV2(categoryData: CategoryDto) {
    const total = await CategoryModel.find().countDocuments();
    const category = await CategoryModel.create({
      name: categoryData.name,
      slug: categoryData?.slug || categoryData?.name?.trim()?.toLocaleLowerCase()?.split(' ')?.join('-'),
      description: categoryData.description,
      icon: categoryData.icon,
      thumbnails: categoryData.thumbnails,
      status: categoryData.status,
      order: total,
    });
    return category;
  }

  public async updateCategoryV2(categoryId: string, categoryData: CategoryDto) {
    const category = await CategoryModel.findByIdAndUpdate(categoryId, {
      name: categoryData.name,
      slug: categoryData?.name?.trim()?.toLocaleLowerCase()?.split(' ')?.join('-'),
      description: categoryData.description,
      icon: categoryData.icon,
      thumbnails: categoryData.thumbnails,
      status: categoryData.status,
    });
    return category;
  }

  public async deleteCategoryV2(categoryId: string) {
    const category = await CategoryModel.findByIdAndDelete(categoryId);
    // TODO: remove all references from other collections - sub category, channel, stream, etc...
    return category;
  }

  public async updateCategoryOrderV2(categoryId: string, order: number) {
    const { order: originOrder } = await CategoryModel.findById(categoryId);
    if (order === originOrder) {
      return true;
    }
    if (order < originOrder) {
      await CategoryModel.updateMany(
        { _id: { $ne: categoryId }, $and: [{ order: { $gte: order } }, { order: { $lt: originOrder } }] },
        { $inc: { order: 1 } },
      );
    } else {
      await CategoryModel.updateMany({ order: order }, { $set: { order: originOrder } });
    }

    await CategoryModel.findByIdAndUpdate(categoryId, { order });
    return true;
  }

  public async getSubCategoriesV2({ page, skip, limit, admin, query }: any) {
    let filter: any = !admin ? { status: STATUS.ACTIVE } : {};
    if (query?.search?.trim()) {
      filter = {
        ...filter,
        $or: [{ name: new RegExp(query?.search?.trim(), 'i') }],
      };
    }

    if (query?.top_category) {
      filter.category = query.top_category;
    }

    if (query?.ids) {
      filter['_id'] = query?.ids;
    }

    let sort: any = { orderInParent: -1, createdAt: 1, name: 1 };
    if (query?.orderBy && query?.orderDirection) {
      sort = {
        [query.orderBy]: query?.orderDirection === 'asc' ? 1 : -1,
      };
    }

    const categoryQuery = SubCategoryModel.find(filter).skip(skip).limit(limit);
    const total = await SubCategoryModel.find().merge(categoryQuery).skip(0).limit(null).countDocuments();
    const categories = await categoryQuery
      .populate({ path: 'category', select: 'id name' })
      .populate('partner')
      .sort(sort);
    return {
      data: categories || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async createSubCategoryV2(categoryData: SubCategoryDto) {
    if (!categoryData.category || !(await CategoryModel.findById(categoryData.category))) {
      throw new NotFoundException('Category');
    }

    // use insertMany instead of create for auto elastic indexing
    const category = await SubCategoryModel.create({
      category: categoryData.category,
      name: categoryData.name,
      slug: categoryData?.slug || categoryData?.name?.trim()?.toLocaleLowerCase()?.split(' ')?.join('-'),
      description: categoryData.description,
      icon: categoryData.icon,
      thumbnails: categoryData.thumbnails,
      tags: categoryData.tags || [],
      status: categoryData.status,
    });

    // trigger elastic indexing
    await SubCategoryModel.findByIdAndUpdate(category.id, {});

    return category;
  }

  public async updateSubCategoryV2(categoryId: string, categoryData: SubCategoryDto) {
    if (!(await CategoryModel.findById(categoryData.category))) {
      throw new NotFoundException('Category');
    }
    const category = await SubCategoryModel.findByIdAndUpdate(
      categoryId,
      {
        category: categoryData.category,
        name: categoryData.name,
        slug: categoryData?.slug || categoryData?.name?.trim()?.toLocaleLowerCase()?.split(' ')?.join('-'),
        description: categoryData.description,
        icon: categoryData.icon,
        thumbnails: categoryData.thumbnails,
        tags: categoryData.tags || [],
        status: categoryData.status,
      },
      { new: true }, // trigger elastic indexing
    );

    if (categoryData?.tags?.length) {
      await this.tagServcie.syncTags(categoryData.tags);
    }
    return category;
  }

  public async deleteSubCategoryV2(categoryId: string) {
    const category = await SubCategoryModel.findByIdAndDelete(categoryId);
    // TODO: remove all references from other collections - sub category, channel, stream, etc...
    return category;
  }

  public async getTrendingSubCategories({ limit = 10 }: { limit?: number }) {
    const categories = await SubCategoryModel.aggregate([
      {
        $lookup: {
          from: 'stream_records',
          localField: '_id',
          foreignField: 'categories',
          as: 'records',
        },
      },
      {
        $match: {
          'records.0': { $exists: true },
        },
      },
      {
        $project: {
          _id: 0,
          id: '$_id',
          thumbnails: 1,
          icon: 1,
          name: 1,
          slug: 1,
          streams: { $size: '$records' },
          views: { $sum: '$records.views' },
        },
      },
      {
        $sort: {
          views: -1,
        },
      },
      { $limit: limit },
    ]);
    return categories;
  }

  public async getCollectionBySlug({ slug }: { slug: string }) {
    const collection = await SubCategoryModel.findOne({ slug: slug?.trim()?.toLowerCase() }).populate('partner');
    if (!collection) {
      throw new NotFoundException('Collection');
    }

    return collection;
  }

  public async getChannelsByCollection({
    slug,
    page,
    limit,
    skip,
  }: {
    slug: string;
    limit: number;
    page: number;
    skip: number;
  }) {
    const collection = await SubCategoryModel.findOne({ slug: slug?.trim()?.toLowerCase() });
    if (!collection) {
      throw new NotFoundException('Collection');
    }

    const query = channelModel
      .find({ subCategories: collection?.id, status: STATUS.ACTIVE })
      .select([
        '-streamKey',
        '-sourceType',
        '-sourceUrl',
        '-isOnMobile',
        '-isOnTV',
        '-isOnWeb',
        '-availableCountries',
        '-restrictedCountries',
        '-languages',
        '-countries',
      ])
      .skip(skip)
      .limit(limit);

    const total = await channelModel.find().merge(query).skip(0).limit(null).countDocuments();
    const items = await query;
    return {
      data: items || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async getLiveStreamersByCollection({
    slug,
    page,
    limit,
    skip,
  }: {
    slug: string;
    limit: number;
    page: number;
    skip: number;
  }) {
    const collection = await SubCategoryModel.findOne({ slug: slug?.trim()?.toLowerCase() });
    if (!collection) {
      throw new NotFoundException('Collection');
    }

    const data = await this.userService.getLiveStreamers(page, limit, null, collection.id);
    return data;
  }

  public async getRewindsByCollection({
    slug,
    page,
    limit,
    skip,
  }: {
    slug: string;
    limit: number;
    page: number;
    skip: number;
  }) {
    const collection = await SubCategoryModel.findOne({ slug: slug?.trim()?.toLowerCase() });
    if (!collection) {
      throw new NotFoundException('Collection');
    }

    const query = streamRecordModel
      .find({ categories: collection.id, deleted: false })
      .populate({ path: 'user', select: 'id firstName lastName username photoUrl' })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select({ thumbnails: 0, protocol: 0 });

    const total = await streamRecordModel.find().merge(query).skip(0).limit(null).countDocuments();
    const items = await query;
    return {
      data: items || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }
}
