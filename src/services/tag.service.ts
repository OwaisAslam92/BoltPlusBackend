import mongoose from 'mongoose';

import { TagDto } from '_app/dtos/tag.dto';
import { tagModel, trendingTagModel } from '_app/models';

export class TagService {
  public tag = tagModel;
  public trendingTag = trendingTagModel;
  static _sharedInstance: TagService = null;

  static getInstance() {
    if (!TagService._sharedInstance) {
      TagService._sharedInstance = new TagService();
    }
    return TagService._sharedInstance;
  }

  public async createTag(tagData: TagDto, owner: String = null) {
    let tag = await this.tag.findOne({ name: tagData.name });
    if (!tag) {
      tag = await this.tag.create({
        owner,
        name: tagData.name,
      });
    }
    return tag;
  }

  public async getTags(limit: number, page: number, skip: number, query: string | null, orderBy?: string) {
    const filter = query ? { name: new RegExp(query, 'i') } : {};
    const tagQuery = this.tag.find(filter).skip(skip).limit(limit);
    if (orderBy) {
      tagQuery.sort({ _id: 1 });
    } else {
      tagQuery.sort({ createdAt: -1 });
    }
    const total = await this.tag.find().merge(tagQuery).skip(0).limit(null).countDocuments();
    const tags = await tagQuery;
    return {
      data: tags || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }
  public async addToTrendingTag(tagId: string, order?: number) {
    return await this.trendingTag.create({ tag: new mongoose.Types.ObjectId(tagId), order });
  }

  public async getTrendingTags() {
    // const query = this.trendingTag.find();
    // const tags = await query.populate({ path: "tag", select: { name: 1, id: 1 } });
    const tags = [
      {
        tag: {
          name: 'Sports',
          id: '61dd02cde63102d16bd66654',
        },
        id: '62d0eb4d6b6324067fd29ef6',
      },
      {
        tag: {
          name: 'Gaming',
          id: '61dd02cae63102d16bd65c63',
        },
        id: '62d4fdd3e87b8e06179668a9',
      },
      {
        tag: {
          name: 'Music',
          id: '61dd02cae63102d16bd65aec',
        },
        id: '62d4fe2fe87b8e0617966906',
      },
      {
        tag: {
          name: 'Education',
          id: '61dd02cae63102d16bd65b87',
        },
        id: '62d4fe7fe87b8e061796690f',
      },
      {
        tag: {
          name: 'Lifestyle',
          id: '61dd02cbe63102d16bd65d92',
        },
        id: '62d4fe95e87b8e0617966972',
      },
      {
        tag: {
          name: 'Metaverse',
          id: '62d4ff15e87b8e0617966b2d',
        },
        id: '62d4ff1ee87b8e0617966b44',
      },
      {
        tag: {
          name: 'Others',
          id: '62d4ff2fe87b8e0617966b84',
        },
        id: '62d4ff34e87b8e0617966b9b',
      },
      {
        tag: {
          name: 'NFT',
          id: '62d4ff3ee87b8e0617966ba1',
        },
        id: '62d4ff42e87b8e0617966bb8',
      },
    ];
    return tags;
  }

  public async syncTags(tags: string[]) {
    const existingTags = await tagModel.find({ name: tags });
    const newTags = tags
      .filter((item) => !existingTags?.some((eItem) => eItem.name?.trim() === item?.trim()))
      .map((item) => ({ name: item }));
    try {
      await tagModel.insertMany(newTags, { ordered: false });
    } catch (error) {
      console.error(error);
    }
  }

  public async getTrendingTagsV2({ limit = 10 }: { limit?: number }) {
    const tags = await tagModel.aggregate([
      {
        $lookup: {
          from: 'stream_feeds',
          as: 'feeds',
          localField: 'name',
          foreignField: 'tags',
        },
      },
      {
        $match: {
          'feeds.0': { $exists: true },
        },
      },
      {
        $addFields: {
          feedCount: {
            $size: '$feeds',
          },
        },
      },
      {
        $sort: {
          feedCount: -1,
        },
      },
      {
        $project: {
          _id: 0,
          id: '$_id',
          name: 1,
          feedCount: 1,
        },
      },
      { $limit: limit },
    ]);
    return tags;
  }
}
