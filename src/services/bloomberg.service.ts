import { BLOOMBERG_RSS } from '_app/config';
import { STATUS } from '_app/enums';
import { NotFoundException } from '_app/exceptions';
import { BaseService } from '_app/interfaces/baseService.interface';
import { BloombergChannelModel, CategoryModel, SubCategoryModel } from '_app/models';
import { Formatter } from '_app/utils';

import { XmlService } from './xml.service';

export class BloombergService extends BaseService {
  // public sample = sampleModel;
  static _sharedInstance: BloombergService = null;
  private xmlService = XmlService.Instance;

  constructor() {
    super('bloomberg-service');
  }

  public static get Instance() {
    if (!BloombergService._sharedInstance) {
      BloombergService._sharedInstance = new BloombergService();
    }
    return BloombergService._sharedInstance;
  }

  public async getRawBloombergContent(url: string) {
    const data = await this.xmlService.getJsonFromBloombergXML(url);
    return data;
  }

  public async syncBloombergOriginalShow(url: string) {
    const data = await this.getRawBloombergContent(url);
    const topBloombergCategory = await CategoryModel.findOne({ slug: 'bloomberg' });
    const channel = data?.channel;
    let subCategory = await SubCategoryModel.findOne({
      slug: Formatter.titleToSlug(channel.title),
      category: topBloombergCategory.id,
    });
    if (!subCategory) {
      subCategory = await SubCategoryModel.findOneAndUpdate(
        { slug: Formatter.titleToSlug(channel.title), category: topBloombergCategory.id },
        {
          name: channel.title,
          description: channel.description,
          partnerContentLink: url,
          icon: topBloombergCategory.icon,
          thumbnails: topBloombergCategory.thumbnails,
          status: STATUS.ACTIVE,
          partner: topBloombergCategory.partner,
        },
        { upsert: true, new: true },
      );
    }

    for (const bChannel of data?.channel?.item) {
      const thumbnail = Array.isArray(bChannel['media:thumbnail'])
        ? bChannel['media:thumbnail']?.[0]?.url
        : bChannel['media:thumbnail']?.url;
      await BloombergChannelModel.findOneAndUpdate(
        { slug: Formatter.titleToSlug(bChannel.title) },
        {
          guid: bChannel.guid?.['#text'],
          title: bChannel.title,
          description: bChannel.description,
          thumbnail,
          pubDate: bChannel.pubDate,
          subTitle: bChannel['media:subTitle'],
          category: subCategory.id,
          media:
            bChannel['media:group']?.['media:content']?.find((item: any) => item.type === 'video/mp4') ||
            bChannel['media:group']?.['media:content']?.[0],
        },
        { upsert: true },
      );
    }
    const episodes = await BloombergChannelModel.find({ category: subCategory.id });

    return { channel, episodes };
  }

  public async syncBloombergBusinessClips(url: string) {
    const data = await this.getRawBloombergContent(url);
    const topBloombergCategory = await CategoryModel.findOne({ slug: 'bloomberg' });
    const topNewsCategory = await CategoryModel.findOne({ slug: 'news' });
    const channel = data?.channel;
    let subCategory = await SubCategoryModel.findOne({
      slug: Formatter.titleToSlug(channel.title),
      category: topNewsCategory.id,
    });
    if (!subCategory) {
      subCategory = await SubCategoryModel.findOneAndUpdate(
        { slug: Formatter.titleToSlug(channel.title), category: topNewsCategory.id },
        {
          name: channel.title,
          description: channel.description,
          partnerContentLink: url,
          icon: topNewsCategory.icon,
          thumbnails: topNewsCategory.thumbnails,
          status: STATUS.ACTIVE,
          partner: topBloombergCategory.partner,
        },
        { upsert: true, new: true },
      );
    }

    for (const bChannel of data?.channel?.item) {
      const thumbnail = Array.isArray(bChannel['media:thumbnail'])
        ? bChannel['media:thumbnail']?.[0]?.url
        : bChannel['media:thumbnail']?.url;
      const media = bChannel?.['media:content'];
      await BloombergChannelModel.findOneAndUpdate(
        { slug: Formatter.titleToSlug(bChannel.title) },
        {
          guid: bChannel.guid?.['#text'],
          title: bChannel.title,
          description: bChannel.description,
          thumbnail,
          pubDate: bChannel.pubDate,
          subTitle: bChannel['media:subTitle'],
          category: subCategory.id,
          media,
        },
        { upsert: true },
      );
    }
    const episodes = await BloombergChannelModel.find({ category: subCategory.id });

    return { channel, episodes };
  }

  public async syncAllContent() {
    const category = await CategoryModel.findOne({ slug: 'bloomberg' });
    const originals = await this.syncBloombergOriginalShow(BLOOMBERG_RSS.ORIGINALS_THE_CIRCUIT);
    const clips = await this.syncBloombergBusinessClips(BLOOMBERG_RSS.BTV_BIZ);
    return { originals, category, clips };
  }

  public async getBloombergChannel({ slug }: { slug: string }) {
    const category = await SubCategoryModel.findOne({ slug: slug?.trim()?.toLowerCase() }).populate('partner');
    if (!category) {
      throw new NotFoundException('Content');
    }
    const channels = await BloombergChannelModel.find({ category: category.id });
    return { ...category?.toJSON(), channels };
  }
}
