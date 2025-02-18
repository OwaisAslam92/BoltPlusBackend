import { Request } from 'express';

export interface PageParams {
  page: number;
  limit: number;
  skip: number;
  pageToken?: string;
  query?: string;
  lastId?: string;
  orderBy?: string;
  orderDirection?: string;
}

export const getPaginator = ({ query = {} }: Request): PageParams => {
  let _page = 1;
  let _limit = 20;
  let _skip = 0;
  let _query: string | null = null;
  let _pageToken: string | undefined;
  let _lastId: string | undefined;
  let _orderBy: string | undefined;
  let _orderDirection: string | undefined;
  if (Number(query.page) > 1) {
    _page = Number(query.page);
    _skip = (_page - 1) * _limit;
  }
  if (query.limit) {
    _limit = Number(query.limit);
    _skip = (_page - 1) * _limit;
  }
  if (query.query) {
    _query = query.query.toString();
  }
  if (query.pageToken) {
    _pageToken = query.pageToken.toString();
  }
  if (query.orderBy) {
    _orderBy = query.orderBy.toString();
  }
  if (query.orderDirection) {
    _orderDirection = query.orderDirection.toString();
  }
  if (query.lastId) {
    _lastId = query.lastId?.toString();
  }
  return {
    ...query,
    page: _page,
    limit: _limit,
    skip: _skip,
    pageToken: _pageToken,
    query: _query,
    orderBy: _orderBy,
    orderDirection: _orderDirection,
    lastId: _lastId,
  };
};
