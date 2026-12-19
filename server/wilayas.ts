export interface WilayaRecord {
  code: number;
  nameAr: string;
  nameFr: string;
  shippingFeeDzd: number;
}

// All 58 Algerian wilayas with server-authoritative Cash on Delivery shipping fees (DZD)
export const ALGERIAN_WILAYAS: readonly WilayaRecord[] = [
  { code: 1, nameAr: 'أدرار', nameFr: 'Adrar', shippingFeeDzd: 1000 },
  { code: 2, nameAr: 'الشلف', nameFr: 'Chlef', shippingFeeDzd: 600 },
  { code: 3, nameAr: 'الأغواط', nameFr: 'Laghouat', shippingFeeDzd: 800 },
  { code: 4, nameAr: 'أم البواقي', nameFr: 'Oum El Bouaghi', shippingFeeDzd: 700 },
  { code: 5, nameAr: 'باتنة', nameFr: 'Batna', shippingFeeDzd: 700 },
  { code: 6, nameAr: 'بجاية', nameFr: 'Béjaïa', shippingFeeDzd: 600 },
  { code: 7, nameAr: 'بسكرة', nameFr: 'Biskra', shippingFeeDzd: 750 },
  { code: 8, nameAr: 'بشار', nameFr: 'Béchar', shippingFeeDzd: 950 },
  { code: 9, nameAr: 'البليدة', nameFr: 'Blida', shippingFeeDzd: 500 },
  { code: 10, nameAr: 'البويرة', nameFr: 'Bouira', shippingFeeDzd: 550 },
  { code: 11, nameAr: 'تمنراست', nameFr: 'Tamanrasset', shippingFeeDzd: 1200 },
  { code: 12, nameAr: 'تبسة', nameFr: 'Tébessa', shippingFeeDzd: 750 },
  { code: 13, nameAr: 'تلمسان', nameFr: 'Tlemcen', shippingFeeDzd: 700 },
  { code: 14, nameAr: 'تيارت', nameFr: 'Tiaret', shippingFeeDzd: 700 },
  { code: 15, nameAr: 'تيزي وزو', nameFr: 'Tizi Ouzou', shippingFeeDzd: 550 },
  { code: 16, nameAr: 'الجزائر', nameFr: 'Alger', shippingFeeDzd: 400 },
  { code: 17, nameAr: 'الجلفة', nameFr: 'Djelfa', shippingFeeDzd: 750 },
  { code: 18, nameAr: 'جيجل', nameFr: 'Jijel', shippingFeeDzd: 650 },
  { code: 19, nameAr: 'سطيف', nameFr: 'Sétif', shippingFeeDzd: 650 },
  { code: 20, nameAr: 'سعيدة', nameFr: 'Saïda', shippingFeeDzd: 750 },
  { code: 21, nameAr: 'سكيكدة', nameFr: 'Skikda', shippingFeeDzd: 650 },
  { code: 22, nameAr: 'سيدي بلعباس', nameFr: 'Sidi Bel Abbès', shippingFeeDzd: 700 },
  { code: 23, nameAr: 'عنابة', nameFr: 'Annaba', shippingFeeDzd: 650 },
  { code: 24, nameAr: 'قالمة', nameFr: 'Guelma', shippingFeeDzd: 700 },
  { code: 25, nameAr: 'قسنطينة', nameFr: 'Constantine', shippingFeeDzd: 650 },
  { code: 26, nameAr: 'المدية', nameFr: 'Médéa', shippingFeeDzd: 550 },
  { code: 27, nameAr: 'مستغانم', nameFr: 'Mostaganem', shippingFeeDzd: 650 },
  { code: 28, nameAr: 'المسيلة', nameFr: "M'Sila", shippingFeeDzd: 700 },
  { code: 29, nameAr: 'معسكر', nameFr: 'Mascara', shippingFeeDzd: 700 },
  { code: 30, nameAr: 'ورقلة', nameFr: 'Ouargla', shippingFeeDzd: 850 },
  { code: 31, nameAr: 'وهران', nameFr: 'Oran', shippingFeeDzd: 600 },
  { code: 32, nameAr: 'البيض', nameFr: 'El Bayadh', shippingFeeDzd: 850 },
  { code: 33, nameAr: 'إليزي', nameFr: 'Illizi', shippingFeeDzd: 1200 },
  { code: 34, nameAr: 'برج بوعريريج', nameFr: 'Bordj Bou Arréridj', shippingFeeDzd: 650 },
  { code: 35, nameAr: 'بومرداس', nameFr: 'Boumerdès', shippingFeeDzd: 500 },
  { code: 36, nameAr: 'الطارف', nameFr: 'El Tarf', shippingFeeDzd: 700 },
  { code: 37, nameAr: 'تندوف', nameFr: 'Tindouf', shippingFeeDzd: 1200 },
  { code: 38, nameAr: 'تيسمسيلت', nameFr: 'Tissemsilt', shippingFeeDzd: 700 },
  { code: 39, nameAr: 'الوادي', nameFr: 'El Oued', shippingFeeDzd: 850 },
  { code: 40, nameAr: 'خنشلة', nameFr: 'Khenchela', shippingFeeDzd: 750 },
  { code: 41, nameAr: 'سوق أهراس', nameFr: 'Souk Ahras', shippingFeeDzd: 750 },
  { code: 42, nameAr: 'تيبازة', nameFr: 'Tipaza', shippingFeeDzd: 500 },
  { code: 43, nameAr: 'ميلة', nameFr: 'Mila', shippingFeeDzd: 650 },
  { code: 44, nameAr: 'عين الدفلى', nameFr: 'Aïn Defla', shippingFeeDzd: 550 },
  { code: 45, nameAr: 'النعامة', nameFr: 'Naâma', shippingFeeDzd: 850 },
  { code: 46, nameAr: 'عين تموشنت', nameFr: 'Aïn Témouchent', shippingFeeDzd: 650 },
  { code: 47, nameAr: 'غرداية', nameFr: 'Ghardaïa', shippingFeeDzd: 850 },
  { code: 48, nameAr: 'غليزان', nameFr: 'Relizane', shippingFeeDzd: 650 },
  { code: 49, nameAr: 'تيميمون', nameFr: 'Timimoun', shippingFeeDzd: 1050 },
  { code: 50, nameAr: 'برج باجي مختار', nameFr: 'Bordj Badji Mokhtar', shippingFeeDzd: 1300 },
  { code: 51, nameAr: 'أولاد جلال', nameFr: 'Ouled Djellal', shippingFeeDzd: 800 },
  { code: 52, nameAr: 'بني عباس', nameFr: 'Béni Abbès', shippingFeeDzd: 1000 },
  { code: 53, nameAr: 'عين صالح', nameFr: 'In Salah', shippingFeeDzd: 1150 },
  { code: 54, nameAr: 'عين قزام', nameFr: 'In Guezzam', shippingFeeDzd: 1350 },
  { code: 55, nameAr: 'تقرت', nameFr: 'Touggourt', shippingFeeDzd: 850 },
  { code: 56, nameAr: 'جانت', nameFr: 'Djanet', shippingFeeDzd: 1250 },
  { code: 57, nameAr: 'المغير', nameFr: "El M'Ghair", shippingFeeDzd: 850 },
  { code: 58, nameAr: 'المنيعة', nameFr: 'El Meniaa', shippingFeeDzd: 950 },
] as const;

export function getWilayaByCode(code: number): WilayaRecord | undefined {
  return ALGERIAN_WILAYAS.find((w) => w.code === code);
}
