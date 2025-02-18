import { PermissionDto } from '_app/dtos';
import { PERMISSION_TYPE } from '_app/enums';
import { BaseService } from '_app/interfaces/baseService.interface';
import { adminRoleModel, permissionModel } from '_app/models';

export class PermissionService extends BaseService {
  public permission = permissionModel;
  public roleModel = adminRoleModel;
  static _sharedInstance: PermissionService = null;

  constructor() {
    super('permission-service');
  }

  public static get Instance() {
    if (!PermissionService._sharedInstance) {
      PermissionService._sharedInstance = new PermissionService();
    }
    return PermissionService._sharedInstance;
  }

  public async getPermissions() {
    return await this.permission.find({ type: PERMISSION_TYPE.ADMIN });
  }

  public async createPermission(data: PermissionDto) {
    const permission = await this.permission.create(data);
    if (data.roles?.length > 0) {
      await this.roleModel.updateMany({ _id: { $in: data.roles } }, { $push: { permissions: permission.id } });
    }
    return permission;
  }

  public async updatePermission(id: string, data: PermissionDto) {
    return await this.permission.findByIdAndUpdate(id, data, { new: true });
  }
}
