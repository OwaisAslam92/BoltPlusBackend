import { ReportDto } from '_app/dtos';
import { reportModel } from '_app/models';

export class ReportService {
  static _sharedInstance: ReportService = null;
  private report = reportModel;

  static getInstance() {
    if (!ReportService._sharedInstance) {
      ReportService._sharedInstance = new ReportService();
    }
    return ReportService._sharedInstance;
  }

  public async getReports(limit: number, page: number, skip: number) {
    const reportQuery = this.report
      .find()
      .populate({ path: 'reporter', select: 'photoUrl id username firstName lastName', strictPopulate: false })
      .populate({
        path: 'entityId',
        populate: { path: 'creator', select: 'photoUrl id username firstName lastName', strictPopulate: false },
        strictPopulate: false,
      })
      .skip(skip)
      .limit(limit);
    reportQuery.sort({ createdAt: -1 });
    const total = await this.report.find().merge(reportQuery).skip(0).limit(null).countDocuments();
    const reports = await reportQuery;
    return {
      data: reports || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async getReportDetail(id: string) {
    return await this.report
      .findById(id)
      .populate({ path: 'reporter', select: 'photoUrl id username firstName lastName', strictPopulate: false })
      .populate({
        path: 'entityId',
        populate: { path: 'creator', select: 'photoUrl id username firstName lastName', strictPopulate: false },
        strictPopulate: false,
      });
  }

  public async reportEntity(userId: string, data: ReportDto) {
    const report = await this.report.create({
      reporter: userId,
      reason: data?.reason,
      entityType: data?.entityType,
      entityId: data?.entityId,
      content: data?.content,
      processed: false,
    });
    return report;
  }
}
