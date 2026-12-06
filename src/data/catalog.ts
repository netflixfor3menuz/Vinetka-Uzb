export type AlbumCategory = "Maktab" | "Universitet" | "Premium";

export type Album = {
  id: string;
  title: string;
  category: AlbumCategory;
  summary: string;
  price: string;
  format: string;
  pages: string;
  cover: string;
  image: string;
  gallery: string[];
  hidden?: boolean;
};

export type PortfolioImage = {
  id: string;
  image: string;
  title: string;
  tag?: string;
  alt: string;
  hidden?: boolean;
};

export type Mantle = {
  id: string;
  title: string;
  description: string;
  price: string;
  image: string;
  alt: string;
};

export type PartnerUniversity = {
  id: string;
  shortName: string;
  subLabel?: string;
  style: "crest" | "bold" | "serif" | "condensed" | "italic" | "monogram";
  logoUrl?: string;
  hidden?: boolean;
};

export type YoutubeShort = {
  id: string;
  title: string;
  url: string;
  hidden?: boolean;
};

export const defaultYoutubeShorts: YoutubeShort[] = [
  {
    id: "short-demo-1",
    title: "Bitiruv fotosessiyasi",
    url: "https://www.youtube.com/shorts/dQw4w9WgXcQ",
    hidden: false,
  },
  {
    id: "short-demo-2",
    title: "Mantiya obrazi",
    url: "https://www.youtube.com/shorts/aqz-KE-bpKQ",
    hidden: false,
  },
  {
    id: "short-demo-3",
    title: "Albom tayyorlash jarayoni",
    url: "https://www.youtube.com/shorts/M7lc1UVf-VE",
    hidden: false,
  },
];

export const partnerUniversities: PartnerUniversity[] = [
  { id: "wiut", shortName: "WIUT", subLabel: "WESTMINSTER", style: "crest" },
  { id: "inha", shortName: "INHA", subLabel: "UNIVERSITY", style: "bold" },
  { id: "tdiu", shortName: "TDIU", subLabel: "TSUE", style: "serif" },
  { id: "tatu", shortName: "TATU", subLabel: "TUIT", style: "condensed" },
  { id: "webster", shortName: "WEBSTER", subLabel: "TASHKENT", style: "italic" },
  { id: "tdyu", shortName: "TDYU", subLabel: "TSUL", style: "monogram" },
  { id: "mdist", shortName: "MDIST", subLabel: "SINGAPORE", style: "bold" },
  { id: "uzmu", shortName: "O'zMU", subLabel: "NUUZ", style: "serif" },
];

export const TELEGRAM_USERNAME = "YOUR_TELEGRAM_USERNAME";
export const PHONE_NUMBER = "+998 90 123 45 67";
export const PHONE_HREF = "tel:+998901234567";

export const telegramOrderLink = (productName?: string) => {
  const message = productName
    ? `Assalomu alaykum! "${productName}" bo'yicha buyurtma bermoqchi edim.`
    : "Assalomu alaykum! Vinetka albomlari bo'yicha ma'lumot olmoqchi edim.";

  return `https://t.me/${TELEGRAM_USERNAME}?text=${encodeURIComponent(message)}`;
};

export const albums: Album[] = [
  {
    id: "sinf-xotiralari",
    title: "Sinf xotiralari",
    category: "Maktab",
    summary: "Sinfingizning eng yorqin lahzalari bir albomda.",
    price: "185 000 so'mdan",
    format: "A4, gorizontal",
    pages: "20 bet",
    cover: "Qattiq muqova, mat",
    image: "",
    gallery: [],
  },
  {
    id: "so'nggi-qong'iroq",
    title: "So'nggi qo'ng'iroq",
    category: "Maktab",
    summary: "Birga o'tgan yillarga samimiy esdalik.",
    price: "210 000 so'mdan",
    format: "A4, vertikal",
    pages: "24 bet",
    cover: "Qattiq muqova, laminat",
    image: "",
    gallery: [],
  },
  {
    id: "universitet-yillari",
    title: "Universitet yillari",
    category: "Universitet",
    summary: "Kampusdagi unutilmas kunlar uchun yilnoma.",
    price: "235 000 so'mdan",
    format: "A4, gorizontal",
    pages: "28 bet",
    cover: "Qattiq muqova, mat",
    image: "",
    gallery: [],
  },
  {
    id: "premium-nashr",
    title: "Premium nashr",
    category: "Premium",
    summary: "Nozik detallar va alohida bezakdagi albom.",
    price: "320 000 so'mdan",
    format: "30 x 30 sm",
    pages: "32 bet",
    cover: "Foto muqova, maxsus bosma",
    image: "",
    gallery: [],
  },
  {
    id: "bir-sinf-bir-hikoya",
    title: "Bir sinf, bir hikoya",
    category: "Maktab",
    summary: "Portretlar va umumiy kadrlar uyg'unligi.",
    price: "195 000 so'mdan",
    format: "A4, vertikal",
    pages: "22 bet",
    cover: "Qattiq muqova, mat",
    image: "",
    gallery: [],
  },
  {
    id: "avlod-yilnomasi",
    title: "Avlod yilnomasi",
    category: "Universitet",
    summary: "Bitiruv guruhingizga mos zamonaviy dizayn.",
    price: "255 000 so'mdan",
    format: "A4, gorizontal",
    pages: "28 bet",
    cover: "Qattiq muqova, laminat",
    image: "",
    gallery: [],
  },
];

export const portfolio: PortfolioImage[] = [
  {
    id: "klassik-qora-mantiya",
    image: "",
    title: "Klassik qora mantiya",
    tag: "LOOK 01",
    alt: "Bitiruv mantiyasidagi model portreti",
  },
  {
    id: "magistr-obrazi",
    image: "",
    title: "Magistr mantiyasi",
    tag: "LOOK 02",
    alt: "Magistratura bitiruv libosi ko'rinishi",
  },
  {
    id: "oltin-lenta-toplam",
    image: "",
    title: "Oltin hoshiyali to'plam",
    tag: "LOOK 03",
    alt: "Maxsus lenta va konfederatkali bitiruv obrazi",
  },
  {
    id: "akademik-uslub",
    image: "",
    title: "Akademik ko'rinish",
    tag: "LOOK 04",
    alt: "Universitet bitiruv mantiyasi namoyishi",
  },
  {
    id: "premium-mantiya-look",
    image: "",
    title: "Premium mantiya",
    tag: "LOOK 05",
    alt: "Bitiruv mantiyasi va konfederatka portreti",
  },
  {
    id: "zamonaviy-bitiruvchi",
    image: "",
    title: "Bitiruv to'plami",
    tag: "LOOK 06",
    alt: "Bitiruv libosidagi model surati",
  },
];

export type FeatureGalleryId = "bitiruv-fotosessiyalari" | "bir-sinf-bir-hikoya" | "kampus-kunlari";

export type FeatureCollection = {
  id: FeatureGalleryId;
  title: string;
  badge: string;
  coverImage: string;
  alt: string;
  photos: PortfolioImage[];
};

export const featureCollections: Record<FeatureGalleryId, FeatureCollection> = {
  "bitiruv-fotosessiyalari": {
    id: "bitiruv-fotosessiyalari",
    title: "Bitiruv fotosessiyalari",
    badge: "01 / 03",
    coverImage: "",
    alt: "Bitiruv kunidan umumiy guruh surati",
    photos: [],
  },
  "bir-sinf-bir-hikoya": {
    id: "bir-sinf-bir-hikoya",
    title: "Bir sinf, bir hikoya",
    badge: "02 / 03",
    coverImage: "",
    alt: "Sinfdoshlar bilan esdalik surati",
    photos: [],
  },
  "kampus-kunlari": {
    id: "kampus-kunlari",
    title: "Kampus kunlari",
    badge: "03 / 03",
    coverImage: "",
    alt: "Universitet hayotidan yorqin lavha",
    photos: [],
  },
};

export const mantles: Mantle[] = [
  {
    id: "bitiruv-mantiyasi",
    title: "Bitiruv mantiyasi",
    description: "Yengil mato, qulay bichim va klassik qora rang.",
    price: "220 000 so'm",
    image: "",
    alt: "Bitiruv libosidagi talaba",
  },
  {
    id: "konfederatka",
    title: "Konfederatka",
    description: "Mantiyaga mos, tartibli va qulay bosh kiyim.",
    price: "85 000 so'm",
    image: "",
    alt: "Bitiruv kuni bosh kiyimi",
  },
  {
    id: "bitiruv-toplami",
    title: "Bitiruv to'plami",
    description: "Mantiya, konfederatka va esdalik lentasi.",
    price: "295 000 so'm",
    image: "",
    alt: "Bir xil bitiruv libosidagi yoshlar",
  },
];