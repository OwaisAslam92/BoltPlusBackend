import { RequestHandler } from 'express';

import { AlreadyExistsException, NotFoundException } from '_app/exceptions';
import { NftProfileService, OpenseaService } from '_app/services';

export const isValidSlug = (): RequestHandler => {
  return async (req, res, next) => {
    const { slug } = req.body;

    try {
      const openseaService = OpenseaService.getInstance();
      const data = await openseaService.getCollectionBySlug(slug);

      if (!data.collection.primary_asset_contracts || !data.collection.primary_asset_contracts.length) {
        next(new NotFoundException('Slug'));
      } else {
        next();
      }
    } catch (error) {
      next(new NotFoundException('Slug'));
    }
  };
};

export const hasSlugExisted = (): RequestHandler => {
  return async (req, res, next) => {
    const { slug } = req.body;
    try {
      const nftProfileService = NftProfileService.getInstance();
      const nftProfile = await nftProfileService.getNftCreatorBySlug(slug);

      if (nftProfile) {
        next(new AlreadyExistsException());
      } else {
        next();
      }
    } catch (error) {
      next(new NotFoundException('Slug'));
    }
  };
};
