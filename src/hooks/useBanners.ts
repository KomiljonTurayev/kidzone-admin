import { createCrudHooks } from './useCrudResource';
import * as bannersApi from '../api/banners';
import type { BannerDto, BannerRequest } from '../types';

const { useList, useItem, useCreate, useUpdate, useDelete } = createCrudHooks<BannerDto, BannerRequest>('banners', {
  list: () => bannersApi.listBanners(),
  get: (id) => bannersApi.getBanner(id),
  create: (data) => bannersApi.createBanner(data),
  update: (id, data) => bannersApi.updateBanner(id, data),
  remove: (id) => bannersApi.deleteBanner(id),
});

export const useBanners = useList;
export const useBanner = useItem;
export const useCreateBanner = useCreate;
export const useUpdateBanner = useUpdate;
export const useDeleteBanner = useDelete;
