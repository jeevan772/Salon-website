export type Lang = "en" | "pa";

export type ServiceCategory = "HAIR" | "GROOMING" | "SKIN" | "BRIDAL" | "NAILS" | "ACADEMY";

export type BookingStatus = "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";

export type ImagePosition =
  | "object-center"
  | "object-[50%_18%]"
  | "object-[50%_20%]"
  | "object-[50%_22%]"
  | "object-top"
  | "object-bottom";

export interface StatItem {
  value: string;
  label: string;
}

export interface SalonInfo {
  name: string;
  phoneDisplay: string;
  whatsappDigits: string;
  addressEn: string;
  addressPa: string;
  hoursEn: string;
  hoursPa: string;
  mapsUrl: string;
  taglineEn: string;
  taglinePa: string;
  announcementEn: string;
  announcementPa: string;
  studioEyebrowEn: string;
  studioEyebrowPa: string;
  studioTitleEn: string;
  studioTitlePa: string;
  studioDescEn: string;
  studioDescPa: string;
  studioImageUrl: string;
  beforeImageUrl: string;
  afterImageUrl: string;
  statsEn: StatItem[];
  statsPa: StatItem[];
}

export type AudienceSegment = "UNISEX" | "MEN" | "WOMEN";

export interface ServiceItem {
  id: string;
  category: string;
  audience?: AudienceSegment;
  nameEn: string;
  namePa: string;
  descEn: string;
  descPa: string;
  priceInr: number;
  durationMin: number;
  featured: boolean;
  active: boolean;
  sortOrder: number;
  imageUrl?: string;
}

export interface LookCardItem {
  id: string;
  num: string;
  titleEn: string;
  titlePa: string;
  tag: string;
  imageUrl: string;
  pos: ImagePosition;
  sortOrder: number;
}

export interface SalonContent {
  updatedAt: string;
  salon: SalonInfo;
  services: ServiceItem[];
  signatureLooks: LookCardItem[];
}

export interface StorageMeta {
  mode: "github" | "local" | "unconfigured";
  repo: string;
  branch: string;
  path: string;
  githubConfigured: boolean;
}

export interface BookingRecord {
  id: string;
  refCode: string;
  clientName: string;
  phone: string;
  date: string;
  timeSlot: string;
  stylistNote: string | null;
  status: string;
  priceInr: number;
  serviceId: string;
  createdAt: string;
  service: {
    id: string;
    nameEn: string;
    namePa: string;
    category: string;
  };
}

export interface AdminStats {
  total: number;
  pending: number;
  confirmed: number;
  completed: number;
  revenue: number;
}
