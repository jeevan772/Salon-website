export type Lang = "en" | "pa";

export type ServiceCategory = "HAIR" | "GROOMING" | "SKIN" | "BRIDAL" | "NAILS";

export type BookingStatus = "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";

export interface ServiceItem {
  id: string;
  category: string;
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
