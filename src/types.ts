export type CategoryId =
  | 'all'
  | 'electronics'
  | 'gaming'
  | 'home_kitchen'
  | 'phones_accessories'
  | 'special_offers';

export type TabId = 'home' | 'categories' | 'wallpapers' | 'cart' | 'favorites' | 'account';

export type WallpaperCategoryId =
  | 'all'
  | 'nature'
  | 'space'
  | 'cars'
  | 'abstract'
  | 'architecture'
  | 'minimal';

export interface WallpaperCategoryItem {
  id: WallpaperCategoryId;
  label: string;
  englishLabel: string;
  description: string;
  accentFrom: string;
  accentTo: string;
}

export type WallpaperProceduralVariant =
  | 'deep_eclipse'
  | 'lunar_horizon'
  | 'midnight_speedlines'
  | 'carbon_grid_waves'
  | 'obsidian_skyline'
  | 'pure_oled_dune';

export interface WallpaperItem {
  id: string;
  title: string;
  englishTitle: string;
  category: Exclude<WallpaperCategoryId, 'all'>;
  resolution: string;
  aspectRatio: string;
  palette: string[];
  savesCount: number;
  featured?: boolean;
  isOled: boolean;
  dateAdded: string;
  image?: string;
  proceduralVariant?: WallpaperProceduralVariant;
  description: string;
}

export interface CategoryItem {
  id: Exclude<CategoryId, 'all'>;
  label: string;
}

export type SvgIllustrationType =
  | 'coffee_maker'
  | 'air_fryer'
  | 'power_bank'
  | 'keyboard'
  | 'controller';

export interface Product {
  id: string;
  name: string;
  englishName?: string;
  category: Exclude<CategoryId, 'all' | 'special_offers'>;
  isSpecialOffer?: boolean;
  isBestSeller?: boolean;
  price?: number;
  oldPrice?: number;
  discountPercent?: number;
  rating: number;
  reviewsCount: number;
  image?: string;
  svgType?: SvgIllustrationType;
  description: string;
  warranty: string;
  inStock: boolean;
  stockCount?: number;
  variants?: string[];
  specs: { label: string; value: string }[];
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedVariant?: string;
}

export interface BannerSlide {
  id: string;
  titleLead: string;
  titleHighlight: string;
  ctaLabel: string;
  targetCategory: CategoryId;
  featuredProductId?: string;
  image: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'offer' | 'order' | 'delivery';
}

export interface Governorate {
  id: string;
  name: string;
  fee: number;
  eta: string;
}

export interface OrderRecord {
  id: string;
  date: string;
  status: 'قيد التجهيز' | 'في الطريق' | 'تم التوصيل';
  customerName: string;
  phone: string;
  governorate: string;
  address: string;
  items: {
    name: string;
    quantity: number;
    price: number;
    variant?: string;
  }[];
  subtotal: number;
  deliveryFee: number;
  discountAmount: number;
  total: number;
}
