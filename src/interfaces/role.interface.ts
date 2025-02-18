export interface AdminRole {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  editable: boolean;
}
