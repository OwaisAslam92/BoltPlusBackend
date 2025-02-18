import * as mongoose from 'mongoose';

import { EpgDto, ProgramDto } from '_app/dtos';
import { epgModel, programModel } from '_app/models';

export class EpgService {
  public epg = epgModel;
  public program = programModel;
  static _sharedInstance: EpgService = null;

  static getInstance() {
    if (!EpgService._sharedInstance) {
      EpgService._sharedInstance = new EpgService();
    }
    return EpgService._sharedInstance;
  }

  public async getEpgs(limit: number, page: number, skip: number | null, orderBy?: string) {
    const epgQuery = this.epg.find().skip(skip).limit(limit);
    if (orderBy) {
      epgQuery.sort({ createdAt: 1 });
    } else {
      epgQuery.sort({ createdAt: -1 });
    }
    const total = await this.epg.find().merge(epgQuery).skip(0).limit(null).countDocuments();
    const epgs = await this.epg.aggregate([
      {
        $lookup: {
          from: 'programs',
          localField: '_id',
          foreignField: 'epg',
          as: 'programs',
        },
      },
      {
        $project: {
          id: '$_id',
          channel: 1,
          status: 1,
          createdAt: 1,
          updatedAt: 1,
          programs: { $size: '$programs' },
        },
      },
    ]);
    return {
      data: epgs || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async createEpg(epgData: EpgDto) {
    const epg = await this.epg.create(epgData);
    return epg;
  }

  public async updateEpg(epgId: string, epgData: EpgDto) {
    const epg = await this.epg.findByIdAndUpdate(epgId, epgData, { new: true });
    return epg;
  }

  public async deleteEpg(epgId: string) {
    const epg = await this.epg.findByIdAndDelete(epgId);
    await this.program.deleteMany({ epg: epgId });
    return epg;
  }

  public async getPrograms(
    epgId: string,
    limit: number,
    page: number,
    skip: number,
    query: string | null,
    orderBy?: string,
  ) {
    const filter = query ? { title: new RegExp(query, 'i'), epg: epgId } : { epg: epgId };
    const programQuery = this.program.find(filter).skip(skip).limit(limit);
    if (orderBy) {
      programQuery.sort({ createdAt: 1 });
    } else {
      programQuery.sort({ createdAt: -1 });
    }
    const total = await this.program.find().merge(programQuery).skip(0).limit(null).countDocuments();
    const programs = await programQuery;
    return {
      data: programs || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async getProgramsByChannelId(
    channelId: string,
    limit: number,
    page: number,
    skip: number,
    query: string | null,
    orderBy?: string,
  ) {
    const epg = await this.epg.findOne({ channel: channelId });
    if (epg) {
      const filter = query ? { title: new RegExp(query, 'i'), epg: epg._id } : { epg: epg._id };
      const programQuery = this.program.find(filter).skip(skip).limit(limit);
      if (orderBy) {
        programQuery.sort({ createdAt: 1 });
      } else {
        programQuery.sort({ createdAt: -1 });
      }
      const total = await this.program.find().merge(programQuery).skip(0).limit(null).countDocuments();
      const programs = await programQuery;
      return {
        data: programs || [],
        page: Number(page),
        limit: Number(limit),
        total,
      };
    } else {
      return {
        data: [],
        page: Number(page),
        limit: Number(limit),
        total: 0,
      };
    }
  }

  public async createProgram(programData: ProgramDto) {
    const program = await this.program.create(programData);
    return program;
  }

  public async updateProgram(programId: string, programData: ProgramDto) {
    const program = await this.program.findByIdAndUpdate(programId, programData, { new: true });
    return program;
  }

  public async deleteProgram(programId: string) {
    const program = await this.program.findByIdAndDelete(programId);
    return program;
  }
}
