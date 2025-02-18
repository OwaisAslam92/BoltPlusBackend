import { CarouselDto } from '_app/dtos';
import { carouselModel } from '_app/models';

export class CarouselService {
  public carousel = carouselModel;

  static _sharedInstance: CarouselService = null;

  static getInstance() {
    if (!CarouselService._sharedInstance) {
      CarouselService._sharedInstance = new CarouselService();
    }
    return CarouselService._sharedInstance;
  }

  public async createCarousel(carouselData: CarouselDto) {
    const carousel = await this.carousel.create(carouselData);
    return carousel;
  }

  public async getCarousels(limit: number, page: number, skip: number, query: string | null, orderBy?: string) {
    const filter = query ? { title: new RegExp(query, 'i') } : {};
    const carouselQuery = this.carousel.find(filter).skip(skip).limit(limit).populate('source');
    if (orderBy) {
      carouselQuery.sort({ title: 1 });
    } else {
      carouselQuery.sort({ createdAt: -1 });
    }
    const total = await this.carousel.find().merge(carouselQuery).skip(0).limit(null).countDocuments();
    const carousels = await carouselQuery;
    return {
      data: carousels || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async updateCarousel(carouselId: string, carouselData: CarouselDto) {
    const carousel = await this.carousel.findByIdAndUpdate(carouselId, carouselData, { new: true });
    return carousel;
  }

  public async deleteCarousel(carouselId: string) {
    const carousel = await this.carousel.findByIdAndDelete(carouselId);
    return carousel;
  }
}
