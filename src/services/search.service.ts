import { SearchQueryDto, SearchType } from '_app/dtos';
import { STATUS } from '_app/enums';
import { HttpException } from '_app/exceptions';
import { User } from '_app/interfaces';
import { SubCategoryModel, channelModel, radioStationModel, tagModel, userModel } from '_app/models';

import { UserService } from './user.service';

export class SearchService {
  public userModel = userModel;
  public channelModel = channelModel;
  public radioModel = radioStationModel;
  public userService = UserService.getInstance();

  static _sharedInstance: SearchService = null;

  static getInstance() {
    if (!SearchService._sharedInstance) {
      SearchService._sharedInstance = new SearchService();
    }
    return SearchService._sharedInstance;
  }

  public async getSearch(limit: number, page: number, skip: number, data: SearchQueryDto, parental: boolean, user?: User) {
    const { query, type = SearchType.channel } = data;
    switch (type) {
      case SearchType.channel:
        return await this.getChannels(limit, page, skip, query, parental);
      case SearchType.radio:
        return await this.getRadioStations(limit, page, skip, query);
      case SearchType.user:
        return await this.getUsers(limit, page, skip, query);
      case SearchType.category:
        return await this.getCategories(limit, page, skip, query);
      case SearchType.tag:
        return await this.getTags(limit, page, skip, query);
      default:
        throw new HttpException(401, 'Invalid search type.');
    }
  }

  private async getChannels(limit: number, page: number, skip: number, query: string | null, parentalControl: boolean, orderBy?: string) {
    const filter = {
      $or: [{ title: new RegExp(query, 'i') }, { channelId: new RegExp(query, 'i') }],
    };
    const data = await this.channelModel.aggregate([
      { $match: { status: STATUS.ACTIVE, ...(parentalControl !== false && { parental: { $ne: parentalControl } }) } },
      { $lookup: { from: 'channel_categories', as: 'categories', foreignField: '_id', localField: 'categories' } },
      { $sort: { title: 1 } },
      {
        $addFields: {
          id: '$_id',
        },
      },
      { $match: filter },
      {
        $project: {
          _id: 0,
          title: 1,
          description: 1,
          channelId: 1,
          id: 1,
          thumbnail: 1,
          coverImage: 1,
          url: 1,
          'categories._id': 1,
          'categories.name': 1,
          'categories.description': 1,
          'categories.icon': 1,
          'categories.status': 1,
        },
      },
      {
        $facet: {
          data: [{ $match: {} }, { $skip: skip }, { $limit: limit }],
          pagination: [{ $count: 'count' }],
        },
      },
    ]);
    return {
      data: data[0]?.data || [],
      page: Number(page),
      limit: Number(limit),
      total: data[0]?.pagination[0]?.count,
      type: SearchType.channel,
    };
  }

  private async getRadioStations(limit: number, page: number, skip: number, query: string | null, orderBy?: string) {
    const filter = {
      $or: [{ title: new RegExp(query, 'i') }],
    };
    const data = await this.radioModel.aggregate([
      { $match: { status: STATUS.ACTIVE } },
      { $sort: { title: 1 } },
      {
        $addFields: {
          id: '$_id',
        },
      },
      { $match: filter },
      {
        $project: {
          _id: 0,
          id: 1,
          title: 1,
          description: 1,
          tvBackgroundColor: 1,
          url: 1,
          logo: 1,
        },
      },
      {
        $facet: {
          data: [{ $match: {} }, { $skip: skip }, { $limit: limit }],
          pagination: [{ $count: 'count' }],
        },
      },
    ]);
    return {
      data: data[0]?.data || [],
      page: Number(page),
      limit: Number(limit),
      total: data[0]?.pagination[0]?.count,
      type: SearchType.radio,
    };
  }

  private async getUsers(limit: number, page: number, skip: number, query: string | null, orderBy?: string) {
    try {

      const escapeRegex = (str:any) => {
        return str.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
      };
  const escapedQuery = escapeRegex(query); // Escape special characters

      // Construct the query object
const searchQuery:any = {};
if (query?.trim()) {
  //console.log(query);
  const escapedQuery = escapeRegex(query); // Escape special characters
  if (escapedQuery) { // Ensure it's not empty after escaping
    searchQuery['$or'] = [
      { fullName: { $regex: escapedQuery, $options: 'i' } },
      { username: { $regex: escapedQuery, $options: 'i' } },
      { firstName: { $regex: escapedQuery, $options: 'i' } },
      { lastName: { $regex: escapedQuery, $options: 'i' } },
    ];
  }
}

// Fetch data from MongoDB
let result:any = await userModel
  .find(searchQuery)
  .select('fullName username photoUrl firstName lastName isLive')
  .skip(skip)
  .limit(limit);

//console.log(result);

// Custom sorting (since MongoDB can't sort using scripts)
result = result.sort((a:any, b:any) => {
  const getSortValue = (doc:any) => {
    if (doc.isLive === undefined) {
      return 2;
    } else if (doc.isLive === true) {
      return 0;
    } else {
      return 1;
    }
  };
  return getSortValue(a) - getSortValue(b);
});
      // @ts-ignore
      /*
      const result = await userModel.esSearch(
        {
          query: {
            query_string: {
              query: query?.trim() ? `${query || ''}*` : '',
              fields: ['*ame'],
            },
          },
          size: limit,
          from: skip,
          sort: [
            {
              _script: {
                type: 'number',
                script: {
                  lang: 'painless',
                  source: `
                    if (doc['isLive'].size() == 0) {
                      return 2;
                    } else if (doc['isLive'].value == true) {
                      return 0;
                    } else {
                      return 1;
                    }
                  `,
                },
                order: 'asc',
              },
            },
          ],
        },
        // {
        //   hydrate: true,
        //   hydrateWithESResults: true,
        //   hydrateOptions: {
        //     select: "fullName username photoUrl firstName lastName",
        //   },
        // }
      );
      */
      return {
        //data: result?.body?.hits?.hits?.map((res: any) => ({ ...res._source, id: res?._id })) || [],
        data: result || [],
        page: Number(page),
        limit: Number(limit),
        total: result?.body?.hits?.total,
        type: SearchType.user,
      };
    } catch (error) {
      console.log(error);
      return {
        data: [],
        page: Number(page),
        limit: Number(limit),
        total: 0,
        type: SearchType.user,
      };
    }
  }

  private async getTags(limit: number, page: number, skip: number, query: string | null, orderBy?: string) {
    try {
      // @ts-ignore
      const result = await tagModel.esSearch({
        query: {
          query_string: {
            query: query?.trim() ? `${query || ''}*` : '',
            fields: ['name'],
          },
        },
        size: limit,
        from: skip,
      });
      return {
        data: result?.body?.hits?.hits?.map((res: any) => ({ ...res._source, id: res?._id })) || [],
        page: Number(page),
        limit: Number(limit),
        total: result?.body?.hits?.total,
        type: SearchType.tag,
      };
    } catch (error) {
      return {
        data: [],
        page: Number(page),
        limit: Number(limit),
        total: 0,
        type: SearchType.tag,
      };
    }
  }

  private async getCategories(limit: number, page: number, skip: number, query: string | null, orderBy?: string) {
    try {
      // @ts-ignore
      const result = await SubCategoryModel.esSearch({
        query: {
          query_string: {
            query: query?.trim() ? `${query || ''}` : '',
            fields: ['name', 'slug'],
          },
        },
        size: limit,
        from: skip,
        sort: [
          {
            _script: {
              type: 'number',
              script: {
                lang: 'painless',
                source: "doc['views'].size() != 0 && doc['views'].value > 0 ? 1 : 0",
              },
              order: 'desc',
            },
          },
          {
            views: {
              order: 'desc',
            },
          },
        ],
      });
      return {
        data: result?.body?.hits?.hits?.map((res: any) => ({ ...res._source, id: res?._id })) || [],
        page: Number(page),
        limit: Number(limit),
        total: result?.body?.hits?.total,
        type: SearchType.category,
      };
    } catch (error) {
      return {
        data: [],
        page: Number(page),
        limit: Number(limit),
        total: 0,
        type: SearchType.category,
      };
    }
  }
}
