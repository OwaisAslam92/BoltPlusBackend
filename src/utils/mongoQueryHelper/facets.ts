export const pagination = (page: number, limit: number): any => ({
  $facet: {
    data: [{ $match: {} }, { $skip: (page - 1) * limit }, { $limit: limit }],
    pagination: [{ $count: 'count' }],
  },
});
