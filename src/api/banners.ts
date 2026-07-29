import { createCrudApi } from './crud';
import type { BannerDto, BannerRequest } from '../types';

const crud = createCrudApi<BannerDto, BannerRequest>('/admin/banners');

export const listBanners = crud.list;
export const getBanner = crud.get;
export const createBanner = crud.create;
export const updateBanner = crud.update;
export const deleteBanner = crud.remove;
