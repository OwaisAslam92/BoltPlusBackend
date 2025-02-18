import { AdminRoleDto } from '_app/dtos';
import { BaseService } from '_app/interfaces/baseService.interface';
import { adminRoleModel } from '_app/models';

export class RoleService extends BaseService {
  public model = adminRoleModel;
  static _sharedInstance: RoleService = null;

  constructor() {
    super('role-service');
  }

  static get Instance() {
    if (!RoleService._sharedInstance) {
      RoleService._sharedInstance = new RoleService();
    }
    return RoleService._sharedInstance;
  }

  public async getRoles() {
    return await this.model.find({}).populate(['permissions', 'users']);
  }

  public async createRole(data: AdminRoleDto) {
    return await this.model.create({ ...data, editable: true });
  }

  public async updateRole(id: string, data: AdminRoleDto) {
    return await this.model.findByIdAndUpdate(id, { ...data, editable: true }, { new: true });
  }

  public async deleteRole(id: string) {
    return await this.model.deleteOne({ _id: id });
  }
}
