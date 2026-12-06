import {
  isSupabaseConfigured,
  supabase,
  SUPABASE_BUCKET,
  SUPABASE_ROW_ID,
  SUPABASE_TABLE,
} from "../lib/supabase";
import {
  albums as defaultAlbums,
  defaultYoutubeShorts,
  featureCollections as defaultFeatureCollections,
  partnerUniversities as defaultPartnerUniversities,
  PHONE_HREF as defaultPhoneHref,
  PHONE_NUMBER as defaultPhoneNumber,
  portfolio as defaultPortfolio,
  TELEGRAM_USERNAME as defaultTelegramUsername,
  type Album,
  type FeatureCollection,
  type FeatureGalleryId,
  type PartnerUniversity,
  type PortfolioImage,
  type YoutubeShort,
} from "./catalog";

export const ALLOWED_ADMIN_EMAIL = "netflixfor3men@gmail.com";
const ADMIN_SESSION_KEY = "vinetka_admin_auth_session_v1";
const ADMIN_PASS_KEY = "vinetka_admin_password_v1";
export const DEFAULT_ADMIN_PASSWORD = "vinetka2026";

export function getAdminPassword(): string {
  try {
    return localStorage.getItem(ADMIN_PASS_KEY) || DEFAULT_ADMIN_PASSWORD;
  } catch {
    return DEFAULT_ADMIN_PASSWORD;
  }
}

export function setAdminPassword(newPass: string): void {
  const clean = newPass.trim() || DEFAULT_ADMIN_PASSWORD;
  try {
    localStorage.setItem(ADMIN_PASS_KEY, clean);
  } catch {
    // ignore
  }
  if (supabase) {
    void supabase.auth.updateUser({ password: clean });
  }
}

export function isAdminAuthenticated(): boolean {
  try {
    const raw =
      sessionStorage.getItem(ADMIN_SESSION_KEY) || localStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { email?: string; authenticated?: boolean };
    return (
      parsed.authenticated === true &&
      parsed.email?.trim().toLowerCase() === ALLOWED_ADMIN_EMAIL
    );
  } catch {
    return false;
  }
}

function persistLocalAdminSession() {
  const payload = JSON.stringify({
    email: ALLOWED_ADMIN_EMAIL,
    authenticated: true,
    loginAt: Date.now(),
  });
  try {
    sessionStorage.setItem(ADMIN_SESSION_KEY, payload);
    localStorage.setItem(ADMIN_SESSION_KEY, payload);
  } catch {
    // ignore
  }
}

export async function verifySupabaseSession(): Promise<boolean> {
  if (!supabase) return isAdminAuthenticated();
  try {
    const { data } = await supabase.auth.getSession();
    const userEmail = data.session?.user?.email?.trim().toLowerCase();
    if (userEmail === ALLOWED_ADMIN_EMAIL) {
      persistLocalAdminSession();
      return true;
    }
    if (data.session && userEmail && userEmail !== ALLOWED_ADMIN_EMAIL) {
      await supabase.auth.signOut();
      logoutAdmin();
      return false;
    }
  } catch {
    // fallback to local check
  }
  return isAdminAuthenticated();
}

export async function loginAdmin(
  email: string,
  password: string,
): Promise<{ ok: boolean; error?: string }> {
  const cleanEmail = email.trim().toLowerCase();
  if (cleanEmail !== ALLOWED_ADMIN_EMAIL) {
    return {
      ok: false,
      error: `Ruxsat etilmagan email! Faqat ${ALLOWED_ADMIN_EMAIL} orqali kirish mumkin.`,
    };
  }

  if (supabase) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: ALLOWED_ADMIN_EMAIL,
        password,
      });
      if (!error && data.user?.email?.toLowerCase() === ALLOWED_ADMIN_EMAIL) {
        persistLocalAdminSession();
        return { ok: true };
      }
      if (error && password !== getAdminPassword()) {
        return {
          ok: false,
          error: "Supabase paroli yoki mahalliy parol noto'g'ri kiritildi.",
        };
      }
    } catch {
      // fallback to local check if offline
    }
  }

  const expectedPass = getAdminPassword();
  if (password !== expectedPass) {
    return {
      ok: false,
      error: "Parol noto'g'ri kiritildi.",
    };
  }

  persistLocalAdminSession();
  return { ok: true };
}

export async function loginWithGoogleSupabase(): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) {
    return {
      ok: false,
      error: "Supabase hali ulanmagan (.env faylga VITE_SUPABASE_URL va VITE_SUPABASE_ANON_KEY kiriting).",
    };
  }
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${window.location.origin}/#admin`,
      queryParams: {
        login_hint: ALLOWED_ADMIN_EMAIL,
      },
    },
  });
  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

export function logoutAdmin(): void {
  try {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    localStorage.removeItem(ADMIN_SESSION_KEY);
  } catch {
    // ignore
  }
  if (supabase) {
    void supabase.auth.signOut();
  }
}

export type SiteSettings = {
  brandName: string;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroDescription: string;
  heroButtonText: string;
  heroImage: string;
  editorialEyebrow: string;
  editorialTitleLine1: string;
  editorialTitleAccent: string;
  catalogTitle: string;
  catalogSeeMoreText: string;
  lookbookEyebrow: string;
  lookbookTitle: string;
  shortsTitle: string;
  contactEyebrow: string;
  contactTitleLine1: string;
  contactTitleAccent: string;
  contactDescription: string;
  telegramUsername: string;
  phoneNumber: string;
  instagramUrl: string;
  footerTagline: string;
  copyrightText: string;
};

export type CMSData = {
  settings: SiteSettings;
  categories: string[];
  albums: Album[];
  featureCollections: Record<FeatureGalleryId, FeatureCollection>;
  lookbook: PortfolioImage[];
  youtubeShorts: YoutubeShort[];
  partnerUniversities: PartnerUniversity[];
};

export const defaultSiteSettings: SiteSettings = {
  brandName: "VINETKA",
  heroTitleLine1: "BITIRUV",
  heroTitleLine2: "XOTIRALARI",
  heroDescription: "Eng yorqin kunlaringizni o'zingizga xos uslubda saqlang.",
  heroButtonText: "ALBOMLARNI KO'RISH",
  heroImage: "",
  editorialEyebrow: "VINETKA / 2026 MAVSUMI",
  editorialTitleLine1: "BIZ TUSHIRGAN",
  editorialTitleAccent: "SURATLAR.",
  catalogTitle: "Albomlar katalogi",
  catalogSeeMoreText: "Ko'proq ko'rish",
  lookbookEyebrow: "LOOKBOOK / MANTIYA OBRAZLARI",
  lookbookTitle: "MANTIYA KO'RINISHLARI",
  shortsTitle: "YOUTUBE SHORTS",
  contactEyebrow: "TEZKOR ALOQA / BUYURTMA",
  contactTitleLine1: "BITIRUV KUNINGIZ UCHUN",
  contactTitleAccent: "HOZIROQ BOG'LANING.",
  contactDescription:
    "Albom dizayni, fotosessiya kuni yoki mantiya to'plamlari bo'yicha savollaringiz bormi? Telegram orqali yozing yoki to'g'ridan-to'g'ri qo'ng'iroq qiling.",
  telegramUsername: defaultTelegramUsername,
  phoneNumber: defaultPhoneNumber,
  instagramUrl: "https://www.instagram.com/",
  footerTagline: "Bitiruv kuningizdan qoladigan eng chiroyli esdalik.",
  copyrightText: "© 2026 VINETKA. BARCHA HUQUQLAR HIMOYALANGAN.",
};

export const getDefaultCMSData = (): CMSData => ({
  settings: { ...defaultSiteSettings },
  categories: ["Maktab", "Universitet", "Premium"],
  albums: structuredClone(defaultAlbums),
  featureCollections: structuredClone(defaultFeatureCollections),
  lookbook: structuredClone(defaultPortfolio),
  youtubeShorts: structuredClone(defaultYoutubeShorts),
  partnerUniversities: structuredClone(defaultPartnerUniversities),
});

const DB_NAME = "vinetka_cms_db";
const STORE_NAME = "cms_state";
const STATE_KEY = "active_cms_data_v1";
const CMS_CACHE_KEY = "vinetka_cms_cache_v1";
const LS_FALLBACK_KEY = "vinetka_cms_fallback_v1";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function mergeWithDefaults(defaults: CMSData, stored: Partial<CMSData>): CMSData {
  const mergedSettings = { ...defaults.settings, ...(stored.settings ?? {}) };
  if (
    mergedSettings.editorialTitleLine1 === "BITIRUV ONLARI" &&
    mergedSettings.editorialTitleAccent === "UMRGA TATIGULIK."
  ) {
    mergedSettings.editorialTitleLine1 = "BIZ TUSHIRGAN";
    mergedSettings.editorialTitleAccent = "SURATLAR.";
  }
  return {
    ...defaults,
    ...stored,
    settings: mergedSettings,
    youtubeShorts:
      Array.isArray(stored.youtubeShorts) && stored.youtubeShorts.length > 0
        ? stored.youtubeShorts
        : defaults.youtubeShorts,
    featureCollections: {
      ...defaults.featureCollections,
      ...(stored.featureCollections ?? {}),
    },
  };
}

function isValidStoredCMS(value: unknown): value is Partial<CMSData> {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<CMSData>;
  return Boolean(
    candidate.settings && Array.isArray(candidate.albums) && candidate.featureCollections,
  );
}

/** Synchronously reads cached CMS data from localStorage for 0ms initial render (SWR). */
export function getCachedCMSData(): CMSData | null {
  try {
    const raw = localStorage.getItem(CMS_CACHE_KEY) ?? localStorage.getItem(LS_FALLBACK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!isValidStoredCMS(parsed)) return null;
    return mergeWithDefaults(getDefaultCMSData(), parsed);
  } catch {
    return null;
  }
}

function saveToLocalCache(data: CMSData): void {
  const serialized = JSON.stringify(data);
  try {
    localStorage.setItem(CMS_CACHE_KEY, serialized);
    localStorage.removeItem(LS_FALLBACK_KEY);
  } catch {
    // ignore quota error; IndexedDB acts as secondary backup
  }
}

async function saveToSupabase(data: CMSData): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.from(SUPABASE_TABLE).upsert(
      {
        id: SUPABASE_ROW_ID,
        data,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );
  } catch {
    // ignore network error
  }
}

async function saveToIndexedDB(data: CMSData): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      store.put(data, STATE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore IndexedDB error
  }
}

/** Revalidates live CMS data from Supabase in the background and syncs localStorage cache. */
export async function loadCMSData(): Promise<CMSData> {
  const defaults = getDefaultCMSData();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from(SUPABASE_TABLE)
        .select("data")
        .eq("id", SUPABASE_ROW_ID)
        .maybeSingle();

      if (!error && data?.data && isValidStoredCMS(data.data)) {
        const merged = mergeWithDefaults(defaults, data.data);
        saveToLocalCache(merged);
        await saveToIndexedDB(merged);
        return merged;
      }
    } catch {
      // fallback to local cache / IndexedDB
    }
  }

  const cached = getCachedCMSData();
  if (cached) {
    return cached;
  }

  // Secondary fallback to IndexedDB (syncs to localStorage & Supabase if found)
  try {
    const db = await openDB();
    const stored = await new Promise<CMSData | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(STATE_KEY);
      req.onsuccess = () => resolve(req.result as CMSData | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (isValidStoredCMS(stored)) {
      const merged = mergeWithDefaults(defaults, stored);
      saveToLocalCache(merged);
      void saveToSupabase(merged);
      return merged;
    }
  } catch {
    // ignore fallback error
  }
  return defaults;
}

export async function saveCMSData(data: CMSData): Promise<void> {
  saveToLocalCache(data);
  await saveToIndexedDB(data);
  await saveToSupabase(data);
}

export async function resetCMSData(): Promise<CMSData> {
  const fresh = getDefaultCMSData();
  await saveCMSData(fresh);
  try {
    localStorage.removeItem(CMS_CACHE_KEY);
    localStorage.removeItem(LS_FALLBACK_KEY);
  } catch {
    // ignore
  }
  return fresh;
}

export function buildTelegramOrderLink(telegramUsername: string, productName?: string): string {
  const cleanUser = telegramUsername.replace(/^@/, "").trim() || defaultTelegramUsername;
  const message = productName
    ? `Assalomu alaykum! "${productName}" bo'yicha buyurtma bermoqchi edim.`
    : "Assalomu alaykum! Vinetka albomlari bo'yicha ma'lumot olmoqchi edim.";

  return `https://t.me/${cleanUser}?text=${encodeURIComponent(message)}`;
}

export function buildPhoneHref(phoneNumber: string): string {
  const digits = phoneNumber.replace(/[^\d+]/g, "");
  return digits ? `tel:${digits}` : defaultPhoneHref;
}

export function extractYouTubeId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }
  try {
    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const url = new URL(normalized);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();
    if (host === "youtu.be") {
      const id = url.pathname.split("/").filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      const parts = url.pathname.split("/").filter(Boolean);
      if (parts[0] === "shorts" || parts[0] === "embed" || parts[0] === "live" || parts[0] === "v") {
        const id = parts[1];
        return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
      }
      const vParam = url.searchParams.get("v");
      return vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam) ? vParam : null;
    }
  } catch {
    return null;
  }
  return null;
}

async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const res = await fetch(dataUrl);
  return res.blob();
}

export async function compressImageFile(
  file: File,
  maxWidth = 1440,
  quality = 0.88,
): Promise<string> {
  const compressedDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Faylni o'qib bo'lmadi"));
    reader.onload = () => {
      const dataUrl = reader.result as string;
      if (file.type === "image/svg+xml") {
        resolve(dataUrl);
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetW = Math.round(img.width * scale);
        const targetH = Math.round(img.height * scale);

        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, targetW, targetH);

        // Try WebP first (supports both photo quality and PNG alpha transparency at ~50% smaller file size)
        const webpDataUrl = canvas.toDataURL("image/webp", quality);
        if (webpDataUrl.startsWith("data:image/webp")) {
          resolve(webpDataUrl);
          return;
        }

        const fallbackType =
          file.type === "image/png" || file.type === "image/webp" ? "image/png" : "image/jpeg";
        resolve(canvas.toDataURL(fallbackType, quality));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });

  // Upload to Supabase Storage "vinetka-media" bucket with 1-year CDN Cache-Control
  if (supabase && isSupabaseConfigured) {
    try {
      const blob = await dataUrlToBlob(compressedDataUrl);
      const isSvg = file.type === "image/svg+xml";
      const isWebp = compressedDataUrl.startsWith("data:image/webp");
      const ext = isSvg ? "svg" : isWebp ? "webp" : file.type === "image/png" ? "png" : "jpg";
      const filePath = `uploads/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error: uploadErr } = await supabase.storage
        .from(SUPABASE_BUCKET)
        .upload(filePath, blob, {
          contentType: isWebp ? "image/webp" : blob.type,
          cacheControl: "31536000",
          upsert: false,
        });

      if (!uploadErr) {
        const { data } = supabase.storage.from(SUPABASE_BUCKET).getPublicUrl(filePath);
        if (data?.publicUrl) {
          const sep = data.publicUrl.includes("?") ? "&" : "?";
          return `${data.publicUrl}${sep}t=${Date.now()}`;
        }
      }
    } catch {
      // Fallback to compressed DataURL if offline
    }
  }

  return compressedDataUrl;
}
