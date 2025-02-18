export enum LINK_TYPE {
  FLASHBACK_2023 = 'flashback_2023',
}

export interface BPLink {
  type: LINK_TYPE;
  linkId: string;
  entityId: string;
  shares: number;
  meta?: object;
}
