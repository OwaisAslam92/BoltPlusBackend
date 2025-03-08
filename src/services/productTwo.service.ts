import { ProductTwoDto } from '_app/dtos';
import { productTwoModel } from '_app/models';

export class ProductTwoService {
  public productTwo = productTwoModel;
  static _sharedInstance: ProductTwoService = null;

  static getInstance() {
    if (!ProductTwoService._sharedInstance) {
      ProductTwoService._sharedInstance = new ProductTwoService();
    }
    return ProductTwoService._sharedInstance;
  }

  public async createProductTwo(productTwoData: ProductTwoDto) {
    const productTwo = await this.productTwo.create(productTwoData);
    return productTwo;
  }

  public async getProductTwos(limit: number, page: number, skip: number, query: string | null, orderBy?: string) {
    const filter = query
      ? {
          $or: [{ name: new RegExp(query, 'i') }],
        }
      : {};
    const productTwoQuery = this.productTwo.find(filter).skip(skip).limit(limit);
    if (orderBy) {
      productTwoQuery.sort({ title: 1 });
    } else {
      productTwoQuery.sort({ createdAt: -1 });
    }
    const total = await this.productTwo.find().merge(productTwoQuery).skip(0).limit(null).countDocuments();
    const productTwos = await productTwoQuery;
    return {
      data: productTwos || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async updateProductTwo(productTwoId: string, productTwoData: ProductTwoDto) {
    const productTwo = await this.productTwo.findByIdAndUpdate(productTwoId, productTwoData, { new: true });
    return productTwo;
  }

  public async deleteProductTwo(productTwoId: string) {
    const productTwo = await this.productTwo.findByIdAndDelete(productTwoId);
    return productTwo;
  }
}