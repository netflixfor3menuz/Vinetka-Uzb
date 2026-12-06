import { useEffect, useRef, useState } from "react";
import type {
  Album,
  AlbumCategory,
  FeatureGalleryId,
  PartnerUniversity,
  PortfolioImage,
} from "../data/catalog";
import {
  ALLOWED_ADMIN_EMAIL,
  compressImageFile,
  extractYouTubeId,
  getAdminPassword,
  isAdminAuthenticated,
  loginAdmin,
  loginWithGoogleSupabase,
  logoutAdmin,
  resetCMSData,
  setAdminPassword,
  verifySupabaseSession,
  type CMSData,
  type SiteSettings,
} from "../data/cmsStore";
import { isSupabaseConfigured } from "../lib/supabase";

type DashboardPage =
  | "bosh-sahifa"
  | "hamkorlar"
  | "ishlarimiz"
  | "albomlar"
  | "mantiyalar"
  | "shorts"
  | "sozlamalar";

const collectionKeys: FeatureGalleryId[] = [
  "bitiruv-fotosessiyalari",
  "bir-sinf-bir-hikoya",
  "kampus-kunlari",
];

type Props = {
  data: CMSData;
  onChange: (next: CMSData) => void;
  onClose: () => void;
};

function IconHome() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M3 8.5 10 3l7 5.5v8a1 1 0 0 1-1 1h-4v-5H8v5H4a1 1 0 0 1-1-1v-8Z" />
    </svg>
  );
}

function IconPartners() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="10" cy="10" r="7" />
      <path d="M10 7v6M7 10h6" />
    </svg>
  );
}

function IconGrid() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="5.5" height="5.5" rx="1.2" />
      <rect x="11.5" y="3" width="5.5" height="5.5" rx="1.2" />
      <rect x="3" y="11.5" width="5.5" height="5.5" rx="1.2" />
      <rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1.2" />
    </svg>
  );
}

function IconBook() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="4" y="2.5" width="12" height="15" rx="1.8" />
      <path d="M7.5 6.5h5M7.5 10h5" />
    </svg>
  );
}

function IconPortrait() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="4.5" y="2.5" width="11" height="15" rx="2" />
      <circle cx="10" cy="8" r="2.2" />
      <path d="M6.8 14.5c.8-1.6 2-2.4 3.2-2.4s2.4.8 3.2 2.4" />
    </svg>
  );
}

function IconSettings() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M4 6h12M4 10h12M4 14h12" />
      <circle cx="7.5" cy="6" r="1.7" fill="currentColor" />
      <circle cx="12.5" cy="10" r="1.7" fill="currentColor" />
      <circle cx="8.5" cy="14" r="1.7" fill="currentColor" />
    </svg>
  );
}

function IconExternal() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M11 4h5v5M16 4 8.5 11.5M14 11.5V15a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3.5" />
    </svg>
  );
}

function IconVideo() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="2.5" y="4" width="15" height="12" rx="2.5" />
      <path d="M8.5 7.5 13 10l-4.5 2.5v-5Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function AdminPanel({ data, onChange, onClose }: Props) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => isAdminAuthenticated());
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [newPasswordInput, setNewPasswordInput] = useState(() => getAdminPassword());

  const [activePage, setActivePage] = useState<DashboardPage>("albomlar");
  const [editingAlbumId, setEditingAlbumId] = useState<string | null>(null);
  const [editingCollectionId, setEditingCollectionId] = useState<FeatureGalleryId | null>(null);
  const [editingPartnerId, setEditingPartnerId] = useState<string | null>(null);
  const [editingLookId, setEditingLookId] = useState<string | null>(null);
  const [editingShortId, setEditingShortId] = useState<string | null>(null);

  const [newCategoryName, setNewCategoryName] = useState("");
  const [collectionImageUrl, setCollectionImageUrl] = useState("");
  const [albumGalleryUrl, setAlbumGalleryUrl] = useState("");
  const [newShortTitle, setNewShortTitle] = useState("");
  const [newShortUrl, setNewShortUrl] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const importInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    verifySupabaseSession().then((valid) => {
      setIsAuthenticated(valid);
    });
  }, []);

  const handleLoginSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsLoggingIn(true);
    try {
      const res = await loginAdmin(loginEmail, loginPassword);
      if (!res.ok) {
        setLoginError(res.error ?? "Kirishda xatolik");
        return;
      }
      setLoginError(null);
      setIsAuthenticated(true);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleGoogleLogin = async () => {
    const res = await loginWithGoogleSupabase();
    if (!res.ok && res.error) {
      setLoginError(res.error);
    }
  };

  const handleLogout = () => {
    logoutAdmin();
    setIsAuthenticated(false);
    setLoginPassword("");
  };

  if (!isAuthenticated) {
    return (
      <div className="admin-login-screen">
        <div className="admin-login-card">
          <div className="admin-login-top">
            <span className="dash-admin-pill">#ADMIN KIRISH</span>
            <h1>
              {data.settings.brandName}
              <span>.</span>
            </h1>
            <p>
              Boshqaruv paneliga kirish uchun tasdiqlangan administrator Gmail manzili va
              parolni kiriting.
            </p>
          </div>

          <form className="admin-login-form" onSubmit={handleLoginSubmit}>
            <div className="dash-field">
              <label className="dash-label">Gmail manzili</label>
              <input
                type="email"
                required
                autoComplete="email"
                placeholder={ALLOWED_ADMIN_EMAIL}
                value={loginEmail}
                onChange={(e) => {
                  setLoginEmail(e.target.value);
                  if (loginError) setLoginError(null);
                }}
              />
            </div>

            <div className="dash-field">
              <label className="dash-label">Maxfiy parol</label>
              <input
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={loginPassword}
                onChange={(e) => {
                  setLoginPassword(e.target.value);
                  if (loginError) setLoginError(null);
                }}
              />
            </div>

            {loginError && <div className="admin-login-error">{loginError}</div>}

            <button
              type="submit"
              className="dash-dark-btn admin-login-submit"
              disabled={isLoggingIn}
            >
              {isLoggingIn ? "TEKSHIRILMOQDA..." : "TIZIMGA KIRISH →"}
            </button>

            {isSupabaseConfigured && (
              <button
                type="button"
                className="dash-action-btn admin-login-submit"
                onClick={handleGoogleLogin}
              >
                GOOGLE ORQALI KIRISH ({ALLOWED_ADMIN_EMAIL})
              </button>
            )}
          </form>

          <button type="button" className="admin-login-back" onClick={onClose}>
            ← Asosiy saytga qaytish
          </button>
        </div>
      </div>
    );
  }

  const notify = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((current) => (current === msg ? null : current));
    }, 2400);
  };

  const updateData = (updater: (draft: CMSData) => CMSData, message = "Saqlandi ✓") => {
    const next = updater(structuredClone(data));
    onChange(next);
    notify(message);
  };

  const updateSettings = <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) => {
    updateData((draft) => {
      draft.settings[key] = value;
      return draft;
    });
  };

  const switchPage = (page: DashboardPage) => {
    setActivePage(page);
    setEditingAlbumId(null);
    setEditingCollectionId(null);
    setEditingPartnerId(null);
    setEditingLookId(null);
    setEditingShortId(null);
  };

  // --- Bosh sahifa (Hero) ---
  const handleHeroUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    try {
      const compressed = await compressImageFile(files[0], 1800, 0.86);
      updateSettings("heroImage", compressed);
    } finally {
      setIsUploading(false);
    }
  };

  // --- Hamkorlar (Universitet logolar) ---
  const handleAddPartner = () => {
    const newId = `uni-${Date.now()}`;
    updateData((draft) => {
      draft.partnerUniversities.unshift({
        id: newId,
        shortName: "YANGI OTM",
        subLabel: "UNIVERSITY",
        style: "bold",
        hidden: false,
      });
      return draft;
    }, "Yangi hamkor qo'shildi ✓");
    setEditingPartnerId(newId);
  };

  const movePartner = (index: number, dir: -1 | 1) => {
    updateData((draft) => {
      const list = draft.partnerUniversities;
      const target = index + dir;
      if (target < 0 || target >= list.length) return draft;
      const [item] = list.splice(index, 1);
      list.splice(target, 0, item);
      return draft;
    });
  };

  const togglePartnerHidden = (id: string) => {
    updateData((draft) => {
      const target = draft.partnerUniversities.find((u) => u.id === id);
      if (target) target.hidden = !target.hidden;
      return draft;
    });
  };

  const deletePartner = (id: string) => {
    updateData((draft) => {
      draft.partnerUniversities = draft.partnerUniversities.filter((u) => u.id !== id);
      return draft;
    }, "Hamkor o'chirildi");
    if (editingPartnerId === id) setEditingPartnerId(null);
  };

  const handlePartnerLogoUpload = async (partnerId: string, files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    try {
      const compressed = await compressImageFile(files[0], 500, 0.9);
      updateData((draft) => {
        const target = draft.partnerUniversities.find((u) => u.id === partnerId);
        if (target) target.logoUrl = compressed;
        return draft;
      }, "Logotip rasmi yuklandi ✓");
    } finally {
      setIsUploading(false);
    }
  };

  // --- Ishlarimiz (3 ta mavzulashtirilgan galereya) ---
  const handleCollectionCoverUpload = async (colId: FeatureGalleryId, files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    try {
      const dataUrl = await compressImageFile(files[0], 1600, 0.85);
      updateData((draft) => {
        draft.featureCollections[colId].coverImage = dataUrl;
        return draft;
      }, "Muqova rasmi yangilandi ✓");
    } finally {
      setIsUploading(false);
    }
  };

  const handleCollectionPhotosUpload = async (colId: FeatureGalleryId, files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    try {
      const uploaded: PortfolioImage[] = [];
      const colTitle = data.featureCollections[colId].title;
      for (let i = 0; i < files.length; i++) {
        const compressed = await compressImageFile(files[i], 1500, 0.84);
        uploaded.push({
          id: `${colId}-${Date.now()}-${i}`,
          image: compressed,
          title: colTitle,
          alt: colTitle,
        });
      }
      updateData((draft) => {
        draft.featureCollections[colId].photos.unshift(...uploaded);
        return draft;
      }, `${uploaded.length} ta rasm qo'shildi ✓`);
    } finally {
      setIsUploading(false);
    }
  };

  const handleAddCollectionPhotoByUrl = (colId: FeatureGalleryId) => {
    const trimmed = collectionImageUrl.trim();
    if (!trimmed) return;
    const colTitle = data.featureCollections[colId].title;
    updateData((draft) => {
      draft.featureCollections[colId].photos.unshift({
        id: `${colId}-${Date.now()}`,
        image: trimmed,
        title: colTitle,
        alt: colTitle,
      });
      return draft;
    }, "Rasm qo'shildi ✓");
    setCollectionImageUrl("");
  };

  const moveCollectionPhoto = (colId: FeatureGalleryId, index: number, dir: -1 | 1) => {
    updateData((draft) => {
      const list = draft.featureCollections[colId].photos;
      const target = index + dir;
      if (target < 0 || target >= list.length) return draft;
      const [item] = list.splice(index, 1);
      list.splice(target, 0, item);
      return draft;
    });
  };

  const deleteCollectionPhoto = (colId: FeatureGalleryId, photoId: string) => {
    updateData((draft) => {
      draft.featureCollections[colId].photos = draft.featureCollections[colId].photos.filter(
        (p) => p.id !== photoId,
      );
      return draft;
    }, "Rasm o'chirildi");
  };

  // --- Albomlar ---
  const handleAddNewAlbum = () => {
    const newId = `albom-${Date.now()}`;
    const defaultCat = (data.categories[0] ?? "Maktab") as AlbumCategory;
    const defaultCover = data.albums[0]?.image ?? "";
    const newAlbum: Album = {
      id: newId,
      title: "Yangi albom",
      category: defaultCat,
      summary: "Bitiruv kuningiz uchun maxsus dizayndagi albom.",
      price: "200 000 so'mdan",
      format: "A4, vertikal",
      pages: "24 bet",
      cover: "Qattiq muqova, mat",
      image: defaultCover,
      gallery: defaultCover ? [defaultCover] : [],
      hidden: false,
    };
    updateData((draft) => {
      draft.albums.unshift(newAlbum);
      return draft;
    }, "Yangi albom qo'shildi ✓");
    setEditingAlbumId(newId);
  };

  const moveAlbum = (index: number, dir: -1 | 1) => {
    updateData((draft) => {
      const list = draft.albums;
      const target = index + dir;
      if (target < 0 || target >= list.length) return draft;
      const [item] = list.splice(index, 1);
      list.splice(target, 0, item);
      return draft;
    });
  };

  const toggleAlbumHidden = (albumId: string) => {
    updateData((draft) => {
      const target = draft.albums.find((a) => a.id === albumId);
      if (target) target.hidden = !target.hidden;
      return draft;
    });
  };

  const handleDeleteAlbum = (albumId: string) => {
    if (data.albums.length <= 1) {
      notify("Kamida 1 ta albom qolishi kerak");
      return;
    }
    updateData((draft) => {
      draft.albums = draft.albums.filter((a) => a.id !== albumId);
      return draft;
    }, "Albom o'chirildi");
    if (editingAlbumId === albumId) setEditingAlbumId(null);
  };

  const updateAlbumField = <K extends keyof Album>(albumId: string, field: K, value: Album[K]) => {
    updateData((draft) => {
      const target = draft.albums.find((a) => a.id === albumId);
      if (target) target[field] = value;
      return draft;
    });
  };

  const handleAlbumCoverUpload = async (albumId: string, files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    try {
      const dataUrl = await compressImageFile(files[0], 1200, 0.85);
      updateData((draft) => {
        const target = draft.albums.find((a) => a.id === albumId);
        if (target) {
          target.image = dataUrl;
          if (target.gallery.length === 0) target.gallery.push(dataUrl);
        }
        return draft;
      }, "Albom muqovasi yuklandi ✓");
    } finally {
      setIsUploading(false);
    }
  };

  const handleAlbumGalleryUpload = async (albumId: string, files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    try {
      const pages: string[] = [];
      for (let i = 0; i < files.length; i++) {
        pages.push(await compressImageFile(files[i], 1500, 0.84));
      }
      updateData((draft) => {
        const target = draft.albums.find((a) => a.id === albumId);
        if (target) target.gallery.push(...pages);
        return draft;
      }, `${pages.length} ta ichki sahifa qo'shildi ✓`);
    } finally {
      setIsUploading(false);
    }
  };

  const handleAddAlbumGalleryUrl = (albumId: string) => {
    const clean = albumGalleryUrl.trim();
    if (!clean) return;
    updateData((draft) => {
      const target = draft.albums.find((a) => a.id === albumId);
      if (target) target.gallery.push(clean);
      return draft;
    }, "Ichki sahifa qo'shildi ✓");
    setAlbumGalleryUrl("");
  };

  const handleAddCategory = () => {
    const clean = newCategoryName.trim();
    if (!clean || data.categories.includes(clean)) return;
    updateData((draft) => {
      draft.categories.push(clean);
      return draft;
    }, `"${clean}" turkumi qo'shildi ✓`);
    setNewCategoryName("");
  };

  const handleRemoveCategory = (cat: string) => {
    if (data.categories.length <= 1) return;
    updateData((draft) => {
      draft.categories = draft.categories.filter((c) => c !== cat);
      return draft;
    }, `"${cat}" turkumi o'chirildi`);
  };

  // --- Mantiyalar (Portret Karusel) ---
  const handleAddLookbookFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    try {
      const items: PortfolioImage[] = [];
      for (let i = 0; i < files.length; i++) {
        const compressed = await compressImageFile(files[i], 1100, 0.85);
        items.push({
          id: `look-${Date.now()}-${i}`,
          image: compressed,
          title: "Yangi mantiya obrazi",
          alt: "Bitiruv mantiyasidagi model portreti",
          hidden: false,
        });
      }
      updateData((draft) => {
        draft.lookbook.unshift(...items);
        return draft;
      }, `${items.length} ta mantiya rasmi qo'shildi ✓`);
      if (items.length === 1) setEditingLookId(items[0].id);
    } finally {
      setIsUploading(false);
    }
  };

  const handleLookSingleImageUpload = async (lookId: string, files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    try {
      const compressed = await compressImageFile(files[0], 1100, 0.85);
      updateData((draft) => {
        const target = draft.lookbook.find((l) => l.id === lookId);
        if (target) target.image = compressed;
        return draft;
      }, "Rasm yangilandi ✓");
    } finally {
      setIsUploading(false);
    }
  };

  const moveLook = (index: number, dir: -1 | 1) => {
    updateData((draft) => {
      const list = draft.lookbook;
      const target = index + dir;
      if (target < 0 || target >= list.length) return draft;
      const [item] = list.splice(index, 1);
      list.splice(target, 0, item);
      return draft;
    });
  };

  const toggleLookHidden = (lookId: string) => {
    updateData((draft) => {
      const target = draft.lookbook.find((l) => l.id === lookId);
      if (target) target.hidden = !target.hidden;
      return draft;
    });
  };

  const deleteLook = (lookId: string) => {
    updateData((draft) => {
      draft.lookbook = draft.lookbook.filter((l) => l.id !== lookId);
      return draft;
    }, "Mantiya rasmi o'chirildi");
    if (editingLookId === lookId) setEditingLookId(null);
  };

  // --- YouTube Shorts ---
  const handleAddShort = () => {
    const cleanUrl = newShortUrl.trim();
    const videoId = extractYouTubeId(cleanUrl);
    if (!videoId) {
      notify("Xatolik: To'g'ri YouTube Shorts havolasini kiriting");
      return;
    }
    const cleanTitle = newShortTitle.trim() || `Video #${(data.youtubeShorts?.length ?? 0) + 1}`;
    const newId = `short-${Date.now()}`;
    updateData((draft) => {
      if (!Array.isArray(draft.youtubeShorts)) draft.youtubeShorts = [];
      draft.youtubeShorts.unshift({
        id: newId,
        title: cleanTitle,
        url: cleanUrl,
        hidden: false,
      });
      return draft;
    }, "YouTube Short qo'shildi ✓");
    setNewShortUrl("");
    setNewShortTitle("");
  };

  const moveShort = (index: number, dir: -1 | 1) => {
    updateData((draft) => {
      const list = draft.youtubeShorts ?? [];
      const target = index + dir;
      if (target < 0 || target >= list.length) return draft;
      const [item] = list.splice(index, 1);
      list.splice(target, 0, item);
      return draft;
    });
  };

  const toggleShortHidden = (shortId: string) => {
    updateData((draft) => {
      const target = (draft.youtubeShorts ?? []).find((s) => s.id === shortId);
      if (target) target.hidden = !target.hidden;
      return draft;
    });
  };

  const deleteShort = (shortId: string) => {
    updateData((draft) => {
      draft.youtubeShorts = (draft.youtubeShorts ?? []).filter((s) => s.id !== shortId);
      return draft;
    }, "Video o'chirildi");
    if (editingShortId === shortId) setEditingShortId(null);
  };

  // --- Backup JSON Export / Import / Reset ---
  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `vinetka-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    notify("Zaxira nusxa yuklab olindi ✓");
  };

  const handleImportJSON = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    try {
      const text = await files[0].text();
      const parsed = JSON.parse(text) as CMSData;
      if (parsed && parsed.settings && parsed.albums) {
        onChange(parsed);
        notify("Zaxira nusxa tiklandi ✓");
      }
    } catch {
      notify("Xatolik: Noto'g'ri JSON fayl");
    }
  };

  const handleResetAll = async () => {
    if (
      !window.confirm(
        "Barcha ma'lumotlarni dastlabki (standart) holatiga qaytarishni xohlaysizmi?",
      )
    ) {
      return;
    }
    const fresh = await resetCMSData();
    onChange(fresh);
    setEditingAlbumId(null);
    setEditingCollectionId(null);
    notify("Standart holatga qaytarildi ✓");
  };

  const editingAlbum = editingAlbumId
    ? data.albums.find((a) => a.id === editingAlbumId) ?? null
    : null;
  const editingCollection = editingCollectionId
    ? data.featureCollections[editingCollectionId]
    : null;

  return (
    <div className="dash-layout">
      {/* LEFT DARK SIDEBAR */}
      <aside className="dash-sidebar">
        <div className="dash-sidebar-top">
          <div className="dash-brand-row">
            <div className="dash-brand-left">
              <span className="dash-brand-dot" />
              <div className="dash-brand-title">
                <strong>
                  {data.settings.brandName}
                  <span>.</span>
                </strong>
              </div>
            </div>
            <span className="dash-admin-pill">#ADMIN</span>
          </div>
        </div>

        <nav className="dash-nav" aria-label="Boshqaruv bo'limlari">
          <button
            type="button"
            className={activePage === "bosh-sahifa" ? "dash-nav-item is-active" : "dash-nav-item"}
            onClick={() => switchPage("bosh-sahifa")}
          >
            <IconHome />
            <span>Bosh sahifa</span>
          </button>

          <button
            type="button"
            className={activePage === "hamkorlar" ? "dash-nav-item is-active" : "dash-nav-item"}
            onClick={() => switchPage("hamkorlar")}
          >
            <IconPartners />
            <span>Hamkorlar (Logolar)</span>
          </button>

          <button
            type="button"
            className={activePage === "ishlarimiz" ? "dash-nav-item is-active" : "dash-nav-item"}
            onClick={() => switchPage("ishlarimiz")}
          >
            <IconGrid />
            <span>Ishlarimiz</span>
          </button>

          <button
            type="button"
            className={activePage === "albomlar" ? "dash-nav-item is-active" : "dash-nav-item"}
            onClick={() => switchPage("albomlar")}
          >
            <IconBook />
            <span>Albomlar</span>
          </button>

          <button
            type="button"
            className={activePage === "mantiyalar" ? "dash-nav-item is-active" : "dash-nav-item"}
            onClick={() => switchPage("mantiyalar")}
          >
            <IconPortrait />
            <span>Mantiya ko'rinishlari</span>
          </button>

          <button
            type="button"
            className={activePage === "shorts" ? "dash-nav-item is-active" : "dash-nav-item"}
            onClick={() => switchPage("shorts")}
          >
            <IconVideo />
            <span>YouTube Shorts</span>
          </button>

          <button
            type="button"
            className={activePage === "sozlamalar" ? "dash-nav-item is-active" : "dash-nav-item"}
            onClick={() => switchPage("sozlamalar")}
          >
            <IconSettings />
            <span>Sayt sozlamalari</span>
          </button>
        </nav>

        <div className="dash-sidebar-bottom">
          <div className="dash-account-box">
            <span className="dash-account-label">ADMINISTRATOR</span>
            <strong>{ALLOWED_ADMIN_EMAIL}</strong>
          </div>
          <button type="button" className="dash-view-site-btn" onClick={onClose}>
            <IconExternal />
            <span>Saytni ko'rish ↗</span>
          </button>
          <button type="button" className="dash-logout-btn" onClick={handleLogout}>
            <span>Hisobdan chiqish</span>
          </button>
        </div>
      </aside>

      {/* RIGHT MAIN CONTENT */}
      <main className="dash-main">
        {(isUploading || statusMessage) && (
          <div className={isUploading ? "dash-status-pill is-loading" : "dash-status-pill"}>
            {isUploading ? "Rasm yuklanmoqda..." : statusMessage}
          </div>
        )}

        {/* PAGE 1: BOSH SAHIFA (HERO) */}
        {activePage === "bosh-sahifa" && (
          <div className="dash-page">
            <header className="dash-page-header">
              <h1>Bosh sahifa</h1>
              <p>
                Saytga kirganda birinchi ko'rinadigan katta banner rasmi, sarlavha va
                bo'lim yozuvlarini shu yerdan o'zgartirasiz.
              </p>
            </header>

            <div className="dash-panel-card">
              <div className="dash-hero-editor-grid">
                <div className="dash-hero-preview-col">
                  <label className="dash-label">Asosiy banner rasmi</label>
                  <div className="dash-image-preview-box">
                    {data.settings.heroImage && (
                      <img src={data.settings.heroImage} alt="Hero banner" />
                    )}
                  </div>
                  <div className="dash-upload-actions">
                    <label className="dash-dark-btn">
                      + Kompyuterdan rasm yuklash
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={(e) => handleHeroUpload(e.target.files)}
                      />
                    </label>
                  </div>
                </div>

                <div className="dash-form-col">
                  <div className="dash-form-row-2">
                    <div className="dash-field">
                      <label className="dash-label">Katta sarlavha (1-qator)</label>
                      <input
                        type="text"
                        value={data.settings.heroTitleLine1}
                        onChange={(e) => updateSettings("heroTitleLine1", e.target.value)}
                      />
                    </div>
                    <div className="dash-field">
                      <label className="dash-label">Katta sarlavha (2-qator)</label>
                      <input
                        type="text"
                        value={data.settings.heroTitleLine2}
                        onChange={(e) => updateSettings("heroTitleLine2", e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="dash-field">
                    <label className="dash-label">Sarlavha ostidagi qisqa jumla</label>
                    <input
                      type="text"
                      value={data.settings.heroDescription}
                      onChange={(e) => updateSettings("heroDescription", e.target.value)}
                    />
                  </div>

                  <div className="dash-field">
                    <label className="dash-label">Tugma yozuvi</label>
                    <input
                      type="text"
                      value={data.settings.heroButtonText}
                      onChange={(e) => updateSettings("heroButtonText", e.target.value)}
                    />
                  </div>

                  <hr className="dash-hr" />

                  <div className="dash-field">
                    <label className="dash-label">Ikkinchi bo'lim tegi (#)</label>
                    <input
                      type="text"
                      value={data.settings.editorialEyebrow}
                      onChange={(e) => updateSettings("editorialEyebrow", e.target.value)}
                    />
                  </div>

                  <div className="dash-form-row-2">
                    <div className="dash-field">
                      <label className="dash-label">Ikkinchi bo'lim sarlavhasi (1-qator)</label>
                      <input
                        type="text"
                        value={data.settings.editorialTitleLine1}
                        onChange={(e) => updateSettings("editorialTitleLine1", e.target.value)}
                      />
                    </div>
                    <div className="dash-field">
                      <label className="dash-label">Ikkinchi bo'lim sarlavhasi (2-qator, rangli)</label>
                      <input
                        type="text"
                        value={data.settings.editorialTitleAccent}
                        onChange={(e) => updateSettings("editorialTitleAccent", e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PAGE 2: HAMKORLAR (LOGOLAR) */}
        {activePage === "hamkorlar" && (
          <div className="dash-page">
            <header className="dash-page-header">
              <h1>Hamkorlar (Logolar)</h1>
              <p>
                "BITIRUV ONLARI" sarlavhasi qarshisida aylanib turadigan universitet va mijozlar
                logotiplari. Yashirilganlari saytda ko'rinmaydi.
              </p>
            </header>

            <div className="dash-toolbar">
              <button type="button" className="dash-dark-btn" onClick={handleAddPartner}>
                + Yangi hamkor qo'shish
              </button>
            </div>

            <div className="dash-list">
              {data.partnerUniversities.map((uni, idx) => {
                const isEditing = editingPartnerId === uni.id;
                return (
                  <div className="dash-row-card-wrap" key={uni.id}>
                    <div className="dash-row-card">
                      <div className="dash-row-left">
                        <div className="dash-row-thumb is-logo">
                          {uni.logoUrl ? (
                            <img src={uni.logoUrl} alt={uni.shortName} />
                          ) : (
                            <span>{uni.shortName.slice(0, 4)}</span>
                          )}
                        </div>
                        <div className="dash-row-info">
                          <div className="dash-row-title-line">
                            <strong>{uni.shortName}</strong>
                            <span
                              className={
                                uni.hidden ? "dash-status-badge is-hidden" : "dash-status-badge is-live"
                              }
                            >
                              • {uni.hidden ? "Yashirin" : "Chop etilgan"}
                            </span>
                          </div>
                          <p>
                            {uni.subLabel || "Universitet"} · Tartib: {String(idx + 1).padStart(2, "0")}
                          </p>
                        </div>
                      </div>

                      <div className="dash-row-actions">
                        <button
                          type="button"
                          className="dash-icon-btn"
                          disabled={idx === 0}
                          onClick={() => movePartner(idx, -1)}
                          title="Yuqoriga"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          className="dash-icon-btn"
                          disabled={idx === data.partnerUniversities.length - 1}
                          onClick={() => movePartner(idx, 1)}
                          title="Pastga"
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          className="dash-action-btn"
                          onClick={() => setEditingPartnerId(isEditing ? null : uni.id)}
                        >
                          {isEditing ? "Yopish" : "Tahrirlash"}
                        </button>
                        <button
                          type="button"
                          className="dash-action-btn"
                          onClick={() => togglePartnerHidden(uni.id)}
                        >
                          {uni.hidden ? "Chop etish" : "Yashirish"}
                        </button>
                        <button
                          type="button"
                          className="dash-delete-btn"
                          onClick={() => deletePartner(uni.id)}
                        >
                          O'chirish
                        </button>
                      </div>
                    </div>

                    {isEditing && (
                      <div className="dash-inline-editor">
                        <div className="dash-form-row-3">
                          <div className="dash-field">
                            <label className="dash-label">Qisqa nomi (masalan: WIUT)</label>
                            <input
                              type="text"
                              value={uni.shortName}
                              onChange={(e) =>
                                updateData((draft) => {
                                  draft.partnerUniversities[idx].shortName = e.target.value;
                                  return draft;
                                })
                              }
                            />
                          </div>
                          <div className="dash-field">
                            <label className="dash-label">Qo'shimcha yozuv (masalan: WESTMINSTER)</label>
                            <input
                              type="text"
                              value={uni.subLabel ?? ""}
                              onChange={(e) =>
                                updateData((draft) => {
                                  draft.partnerUniversities[idx].subLabel = e.target.value;
                                  return draft;
                                })
                              }
                            />
                          </div>
                          <div className="dash-field">
                            <label className="dash-label">Ko'rinish uslubi</label>
                            <select
                              value={uni.style}
                              onChange={(e) =>
                                updateData((draft) => {
                                  draft.partnerUniversities[idx].style = e.target
                                    .value as PartnerUniversity["style"];
                                  return draft;
                                })
                              }
                            >
                              <option value="crest">Gerbli (Crest)</option>
                              <option value="bold">Qalin (Bold)</option>
                              <option value="serif">Klassik (Serif)</option>
                              <option value="condensed">Uzun (Condensed)</option>
                              <option value="italic">Qiya (Italic)</option>
                              <option value="monogram">Akademik (Monogram)</option>
                            </select>
                          </div>
                        </div>

                        <div className="dash-logo-upload-bar">
                          <label className="dash-dark-btn is-sm">
                            + Logotip rasmini yuklash (PNG / SVG / JPG)
                            <input
                              type="file"
                              accept="image/*"
                              hidden
                              onChange={(e) => handlePartnerLogoUpload(uni.id, e.target.files)}
                            />
                          </label>
                          {uni.logoUrl && (
                            <button
                              type="button"
                              className="dash-action-btn"
                              onClick={() =>
                                updateData((draft) => {
                                  delete draft.partnerUniversities[idx].logoUrl;
                                  return draft;
                                })
                              }
                            >
                              Yuklangan rasmni olib tashlash (matnli logotipga qaytish)
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* PAGE 3: ISHLARIMIZ (3 TA GALEREYA) */}
        {activePage === "ishlarimiz" && (
          <div className="dash-page">
            {!editingCollection ? (
              <>
                <header className="dash-page-header">
                  <h1>Ishlarimiz</h1>
                  <p>
                    Bosh sahifadagi 3 ta asosiy turkum ("Bitiruv fotosessiyalari", "Bir sinf, bir
                    hikoya", "Kampus kunlari"). Har birining ustiga bosib ichki portfolio
                    rasmlarini joylashtiring.
                  </p>
                </header>

                <div className="dash-list">
                  {collectionKeys.map((key, idx) => {
                    const col = data.featureCollections[key];
                    return (
                      <div className="dash-row-card" key={col.id}>
                        <div className="dash-row-left">
                          <div className="dash-row-thumb">
                            {col.coverImage && <img src={col.coverImage} alt={col.title} />}
                          </div>
                          <div className="dash-row-info">
                            <div className="dash-row-title-line">
                              <strong>{col.title}</strong>
                              <span className="dash-status-badge is-live">
                                • {col.photos.length} ta rasm
                              </span>
                            </div>
                            <p>
                              /{col.id} · Bo'lim: 0{idx + 1}
                            </p>
                          </div>
                        </div>

                        <div className="dash-row-actions">
                          <button
                            type="button"
                            className="dash-dark-btn is-sm"
                            onClick={() => setEditingCollectionId(col.id)}
                          >
                            Rasmlarni boshqarish / Tahrirlash →
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <>
                <div className="dash-back-bar">
                  <button
                    type="button"
                    className="dash-action-btn"
                    onClick={() => setEditingCollectionId(null)}
                  >
                    ← Ishlarimiz ro'yxatiga qaytish
                  </button>
                </div>

                <header className="dash-page-header">
                  <h1>{editingCollection.title}</h1>
                  <p>
                    Ushbu bo'limning bosh sahifadagi muqova rasmini va ichiga bosib kirganda
                    chiqadigan barcha portfolio rasmlarini shu yerdan boshqarasiz.
                  </p>
                </header>

                <div className="dash-panel-card">
                  <div className="dash-hero-editor-grid">
                    <div className="dash-hero-preview-col">
                      <label className="dash-label">Bosh sahifadagi muqova rasmi</label>
                      <div className="dash-image-preview-box">
                        {editingCollection.coverImage && (
                          <img src={editingCollection.coverImage} alt={editingCollection.title} />
                        )}
                      </div>
                      <label className="dash-dark-btn">
                        + Muqova rasmini almashtirish
                        <input
                          type="file"
                          accept="image/*"
                          hidden
                          onChange={(e) =>
                            handleCollectionCoverUpload(editingCollection.id, e.target.files)
                          }
                        />
                      </label>
                    </div>

                    <div className="dash-form-col">
                      <div className="dash-field">
                        <label className="dash-label">Turkum nomi</label>
                        <input
                          type="text"
                          value={editingCollection.title}
                          onChange={(e) =>
                            updateData((draft) => {
                              draft.featureCollections[editingCollection.id].title =
                                e.target.value;
                              return draft;
                            })
                          }
                        />
                      </div>

                      {editingCollection.id === "bitiruv-fotosessiyalari" && (
                        <div className="dash-field">
                          <label className="dash-label">Burchakdagi yozuv (masalan: 01 / 04)</label>
                          <input
                            type="text"
                            value={editingCollection.badge}
                            onChange={(e) =>
                              updateData((draft) => {
                                draft.featureCollections[editingCollection.id].badge =
                                  e.target.value;
                                return draft;
                              })
                            }
                          />
                        </div>
                      )}

                      <label className="dash-upload-dropzone">
                        <strong>+ Ichki galereyaga rasm yuklash (1 ta yoki ko'p rasm)</strong>
                        <span>
                          Kompyuter yoki telefondan bir vaqtda bir nechta rasm tanlashingiz mumkin
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          hidden
                          onChange={(e) =>
                            handleCollectionPhotosUpload(editingCollection.id, e.target.files)
                          }
                        />
                      </label>

                      <div className="dash-url-bar">
                        <input
                          type="text"
                          placeholder="Yoki rasm URL manzilini kiriting (https://...)"
                          value={collectionImageUrl}
                          onChange={(e) => setCollectionImageUrl(e.target.value)}
                        />
                        <button
                          type="button"
                          className="dash-action-btn"
                          onClick={() => handleAddCollectionPhotoByUrl(editingCollection.id)}
                        >
                          URL qo'shish
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="dash-list dash-mt">
                  {editingCollection.photos.map((photo, idx) => (
                    <div className="dash-row-card" key={photo.id}>
                      <div className="dash-row-left">
                        <div className="dash-row-thumb">
                          {photo.image && <img src={photo.image} alt={photo.alt} />}
                        </div>
                        <div className="dash-row-info">
                          <div className="dash-row-title-line">
                            <strong>Rasm #{String(idx + 1).padStart(2, "0")}</strong>
                            <span className="dash-status-badge is-live">• Galereyada</span>
                          </div>
                          <p>{editingCollection.title}</p>
                        </div>
                      </div>

                      <div className="dash-row-actions">
                        <button
                          type="button"
                          className="dash-icon-btn"
                          disabled={idx === 0}
                          onClick={() => moveCollectionPhoto(editingCollection.id, idx, -1)}
                          title="Yuqoriga"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          className="dash-icon-btn"
                          disabled={idx === editingCollection.photos.length - 1}
                          onClick={() => moveCollectionPhoto(editingCollection.id, idx, 1)}
                          title="Pastga"
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          className="dash-delete-btn"
                          onClick={() => deleteCollectionPhoto(editingCollection.id, photo.id)}
                        >
                          O'chirish
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* PAGE 4: ALBOMLAR (1:1 WITH UPLOADED SCREENSHOT) */}
        {activePage === "albomlar" && (
          <div className="dash-page">
            {!editingAlbum ? (
              <>
                <header className="dash-page-header">
                  <h1>Albomlar</h1>
                  <p>
                    Chop etilgan albomlar bosh sahifa, katalog va o'z sahifasida ko'rinadi.
                    Yashirilganlari ochiq saytda chiqmaydi.
                  </p>
                </header>

                <div className="dash-toolbar">
                  <button type="button" className="dash-dark-btn" onClick={handleAddNewAlbum}>
                    + Yangi albom qo'shish
                  </button>
                </div>

                <div className="dash-list">
                  {data.albums.map((album, idx) => (
                    <div className="dash-row-card" key={album.id}>
                      <div className="dash-row-left">
                        <div className="dash-row-thumb">
                          {album.image && <img src={album.image} alt={album.title} />}
                        </div>
                        <div className="dash-row-info">
                          <div className="dash-row-title-line">
                            <strong>{album.title}</strong>
                            <span
                              className={
                                album.hidden
                                  ? "dash-status-badge is-hidden"
                                  : "dash-status-badge is-live"
                              }
                            >
                              • {album.hidden ? "Yashirin" : "Chop etilgan"}
                            </span>
                          </div>
                          <p>
                            /{album.id} · Nashr: {String(idx + 1).padStart(2, "0")} ·{" "}
                            {album.category} · {album.price}
                          </p>
                        </div>
                      </div>

                      <div className="dash-row-actions">
                        <button
                          type="button"
                          className="dash-icon-btn"
                          disabled={idx === 0}
                          onClick={() => moveAlbum(idx, -1)}
                          title="Yuqoriga"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          className="dash-icon-btn"
                          disabled={idx === data.albums.length - 1}
                          onClick={() => moveAlbum(idx, 1)}
                          title="Pastga"
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          className="dash-action-btn"
                          onClick={() => setEditingAlbumId(album.id)}
                        >
                          Tahrirlash
                        </button>
                        <button
                          type="button"
                          className="dash-action-btn"
                          onClick={() => toggleAlbumHidden(album.id)}
                        >
                          {album.hidden ? "Chop etish" : "Yashirish"}
                        </button>
                        <button
                          type="button"
                          className="dash-delete-btn"
                          onClick={() => handleDeleteAlbum(album.id)}
                        >
                          O'chirish
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Katalog turkumlari (Maktab, Universitet, Premium) */}
                <div className="dash-panel-card dash-mt-lg">
                  <div className="dash-row-between">
                    <div>
                      <h3 className="dash-card-title">Katalog turkumlari (Filter tugmalari)</h3>
                      <p className="dash-card-sub">
                        Albomlar katalogi tepasida chiqadigan saralash tugmalari.
                      </p>
                    </div>
                    <div className="dash-url-bar">
                      <input
                        type="text"
                        placeholder="Yangi turkum nomi..."
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                      />
                      <button type="button" className="dash-action-btn" onClick={handleAddCategory}>
                        + Qo'shish
                      </button>
                    </div>
                  </div>
                  <div className="dash-tags-row">
                    {data.categories.map((cat) => (
                      <span className="dash-tag-chip" key={cat}>
                        {cat}
                        {data.categories.length > 1 && (
                          <button type="button" onClick={() => handleRemoveCategory(cat)}>
                            ✕
                          </button>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="dash-back-bar">
                  <button
                    type="button"
                    className="dash-action-btn"
                    onClick={() => setEditingAlbumId(null)}
                  >
                    ← Albomlar ro'yxatiga qaytish
                  </button>
                </div>

                <header className="dash-page-header">
                  <h1>{editingAlbum.title}</h1>
                  <p>
                    Albomning muqova rasmi, narxi, o'lchamlari va bosganda chiqadigan ichki
                    sahifa rasmlarini tahrirlang.
                  </p>
                </header>

                <div className="dash-panel-card">
                  <div className="dash-hero-editor-grid">
                    <div className="dash-hero-preview-col">
                      <label className="dash-label">Albom asosiy muqova rasmi</label>
                      <div className="dash-image-preview-box">
                        {editingAlbum.image && (
                          <img src={editingAlbum.image} alt={editingAlbum.title} />
                        )}
                      </div>
                      <label className="dash-dark-btn">
                        + Muqova rasmini yuklash
                        <input
                          type="file"
                          accept="image/*"
                          hidden
                          onChange={(e) =>
                            handleAlbumCoverUpload(editingAlbum.id, e.target.files)
                          }
                        />
                      </label>
                    </div>

                    <div className="dash-form-col">
                      <div className="dash-form-row-2">
                        <div className="dash-field">
                          <label className="dash-label">Albom nomi</label>
                          <input
                            type="text"
                            value={editingAlbum.title}
                            onChange={(e) =>
                              updateAlbumField(editingAlbum.id, "title", e.target.value)
                            }
                          />
                        </div>
                        <div className="dash-field">
                          <label className="dash-label">Turkumi</label>
                          <select
                            value={editingAlbum.category}
                            onChange={(e) =>
                              updateAlbumField(
                                editingAlbum.id,
                                "category",
                                e.target.value as AlbumCategory,
                              )
                            }
                          >
                            {data.categories.map((cat) => (
                              <option value={cat} key={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="dash-form-row-2">
                        <div className="dash-field">
                          <label className="dash-label">Narxi</label>
                          <input
                            type="text"
                            value={editingAlbum.price}
                            onChange={(e) =>
                              updateAlbumField(editingAlbum.id, "price", e.target.value)
                            }
                          />
                        </div>
                        <div className="dash-field">
                          <label className="dash-label">O'lchami (masalan: A4, gorizontal)</label>
                          <input
                            type="text"
                            value={editingAlbum.format}
                            onChange={(e) =>
                              updateAlbumField(editingAlbum.id, "format", e.target.value)
                            }
                          />
                        </div>
                      </div>

                      <div className="dash-form-row-2">
                        <div className="dash-field">
                          <label className="dash-label">Sahifalar soni (masalan: 24 bet)</label>
                          <input
                            type="text"
                            value={editingAlbum.pages}
                            onChange={(e) =>
                              updateAlbumField(editingAlbum.id, "pages", e.target.value)
                            }
                          />
                        </div>
                        <div className="dash-field">
                          <label className="dash-label">Muqova turi (masalan: Qattiq muqova, mat)</label>
                          <input
                            type="text"
                            value={editingAlbum.cover}
                            onChange={(e) =>
                              updateAlbumField(editingAlbum.id, "cover", e.target.value)
                            }
                          />
                        </div>
                      </div>

                      <div className="dash-field">
                        <label className="dash-label">
                          Qisqacha izoh (Albom ustiga bosib kirganda ko'rinadi)
                        </label>
                        <textarea
                          rows={2}
                          value={editingAlbum.summary}
                          onChange={(e) =>
                            updateAlbumField(editingAlbum.id, "summary", e.target.value)
                          }
                        />
                      </div>
                    </div>
                  </div>

                  <hr className="dash-hr" />

                  <h3 className="dash-card-title">
                    Albomning ichki sahifa rasmlari ({editingAlbum.gallery.length} ta)
                  </h3>
                  <p className="dash-card-sub">
                    Mijoz albom ustiga bosganda ochiladigan oynada shu rasmlar ketma-ket
                    ko'rsatiladi.
                  </p>

                  <div className="dash-form-row-2 dash-mt">
                    <label className="dash-upload-dropzone">
                      <strong>+ Ichki sahifa rasmlarini yuklash</strong>
                      <span>Bir yoki bir nechta rasm tanlashingiz mumkin</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        hidden
                        onChange={(e) =>
                          handleAlbumGalleryUpload(editingAlbum.id, e.target.files)
                        }
                      />
                    </label>

                    <div className="dash-url-bar">
                      <input
                        type="text"
                        placeholder="Yoki ichki sahifa rasm URL manzilini kiriting..."
                        value={albumGalleryUrl}
                        onChange={(e) => setAlbumGalleryUrl(e.target.value)}
                      />
                      <button
                        type="button"
                        className="dash-action-btn"
                        onClick={() => handleAddAlbumGalleryUrl(editingAlbum.id)}
                      >
                        Qo'shish
                      </button>
                    </div>
                  </div>

                  <div className="dash-list dash-mt">
                    {editingAlbum.gallery.map((imgUrl, idx) => (
                      <div className="dash-row-card" key={`${imgUrl.slice(0, 24)}-${idx}`}>
                        <div className="dash-row-left">
                          <div className="dash-row-thumb">
                            {imgUrl && <img src={imgUrl} alt="" />}
                          </div>
                          <div className="dash-row-info">
                            <strong>{idx + 1}-sahifa rasmi</strong>
                            <p>{editingAlbum.title}</p>
                          </div>
                        </div>
                        <div className="dash-row-actions">
                          <button
                            type="button"
                            className="dash-icon-btn"
                            disabled={idx === 0}
                            onClick={() => {
                              const next = [...editingAlbum.gallery];
                              const [moved] = next.splice(idx, 1);
                              next.splice(idx - 1, 0, moved);
                              updateAlbumField(editingAlbum.id, "gallery", next);
                            }}
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            className="dash-icon-btn"
                            disabled={idx === editingAlbum.gallery.length - 1}
                            onClick={() => {
                              const next = [...editingAlbum.gallery];
                              const [moved] = next.splice(idx, 1);
                              next.splice(idx + 1, 0, moved);
                              updateAlbumField(editingAlbum.id, "gallery", next);
                            }}
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            className="dash-delete-btn"
                            disabled={editingAlbum.gallery.length <= 1}
                            onClick={() => {
                              if (editingAlbum.gallery.length <= 1) return;
                              updateAlbumField(
                                editingAlbum.id,
                                "gallery",
                                editingAlbum.gallery.filter((_, i) => i !== idx),
                              );
                            }}
                          >
                            O'chirish
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* PAGE 5: MANTIYA KO'RINISHLARI (PORTRET KARUSEL) */}
        {activePage === "mantiyalar" && (
          <div className="dash-page">
            <header className="dash-page-header">
              <h1>Mantiya ko'rinishlari</h1>
              <p>
                Katalogdan keyin chiqadigan vertikal (portret) mantiya modellari karuseli.
                Yashirilganlari saytda aylanmaydi.
              </p>
            </header>

            <div className="dash-toolbar">
              <label className="dash-dark-btn">
                + Yangi mantiya rasmi qo'shish
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  hidden
                  onChange={(e) => handleAddLookbookFiles(e.target.files)}
                />
              </label>
            </div>

            <div className="dash-list">
              {data.lookbook.map((item, idx) => {
                const isEditing = editingLookId === item.id;
                return (
                  <div className="dash-row-card-wrap" key={item.id}>
                    <div className="dash-row-card">
                      <div className="dash-row-left">
                        <div className="dash-row-thumb is-portrait">
                          {item.image && <img src={item.image} alt={item.title} />}
                        </div>
                        <div className="dash-row-info">
                          <div className="dash-row-title-line">
                            <strong>{item.title}</strong>
                            <span
                              className={
                                item.hidden
                                  ? "dash-status-badge is-hidden"
                                  : "dash-status-badge is-live"
                              }
                            >
                              • {item.hidden ? "Yashirin" : "Chop etilgan"}
                            </span>
                          </div>
                          <p>
                            /{item.id} · Tartib: {String(idx + 1).padStart(2, "0")}
                          </p>
                        </div>
                      </div>

                      <div className="dash-row-actions">
                        <button
                          type="button"
                          className="dash-icon-btn"
                          disabled={idx === 0}
                          onClick={() => moveLook(idx, -1)}
                          title="Yuqoriga"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          className="dash-icon-btn"
                          disabled={idx === data.lookbook.length - 1}
                          onClick={() => moveLook(idx, 1)}
                          title="Pastga"
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          className="dash-action-btn"
                          onClick={() => setEditingLookId(isEditing ? null : item.id)}
                        >
                          {isEditing ? "Yopish" : "Tahrirlash"}
                        </button>
                        <button
                          type="button"
                          className="dash-action-btn"
                          onClick={() => toggleLookHidden(item.id)}
                        >
                          {item.hidden ? "Chop etish" : "Yashirish"}
                        </button>
                        <button
                          type="button"
                          className="dash-delete-btn"
                          onClick={() => deleteLook(item.id)}
                        >
                          O'chirish
                        </button>
                      </div>
                    </div>

                    {isEditing && (
                      <div className="dash-inline-editor">
                        <div className="dash-form-row-2">
                          <div className="dash-field">
                            <label className="dash-label">Mantiya / Obraz nomi</label>
                            <input
                              type="text"
                              value={item.title}
                              onChange={(e) =>
                                updateData((draft) => {
                                  draft.lookbook[idx].title = e.target.value;
                                  return draft;
                                })
                              }
                            />
                          </div>
                          <div className="dash-field">
                            <label className="dash-label">Rasmni almashtirish</label>
                            <label className="dash-dark-btn is-sm">
                              + Boshqa rasm yuklash
                              <input
                                type="file"
                                accept="image/*"
                                hidden
                                onChange={(e) =>
                                  handleLookSingleImageUpload(item.id, e.target.files)
                                }
                              />
                            </label>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* PAGE 5B: YOUTUBE SHORTS */}
        {activePage === "shorts" && (
          <div className="dash-page">
            <header className="dash-page-header">
              <h1>YouTube Shorts</h1>
              <p>
                YouTube'ga joylagan Shorts videolaringiz havolasini qo'shing — ular "Mantiya
                ko'rinishlari" bo'limidan pastda, saytning o'zida ko'rinadi va ijro etiladi.
              </p>
            </header>

            <div className="dash-panel-card">
              <div className="dash-field" style={{ marginBottom: "16px" }}>
                <label className="dash-label">Bo'lim sarlavhasi</label>
                <input
                  type="text"
                  value={data.settings.shortsTitle ?? "YOUTUBE SHORTS"}
                  onChange={(e) => updateSettings("shortsTitle", e.target.value)}
                />
              </div>

              <hr className="dash-hr" />

              <h3 className="dash-card-title">Yangi YouTube Short qo'shish</h3>
              <p className="dash-card-sub">
                Masalan: https://youtube.com/shorts/XXXXXXXXXXX yoki https://youtu.be/XXXXXXXXXXX
              </p>

              <div className="dash-form-row-2 dash-mt">
                <div className="dash-field">
                  <label className="dash-label">Video sarlavhasi (ixtiyoriy)</label>
                  <input
                    type="text"
                    placeholder="Masalan: Bitiruv kuni lavhasi"
                    value={newShortTitle}
                    onChange={(e) => setNewShortTitle(e.target.value)}
                  />
                </div>
                <div className="dash-field">
                  <label className="dash-label">YouTube Shorts havolasi (URL)</label>
                  <div className="dash-url-bar">
                    <input
                      type="text"
                      placeholder="https://youtube.com/shorts/..."
                      value={newShortUrl}
                      onChange={(e) => setNewShortUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddShort();
                        }
                      }}
                    />
                    <button type="button" className="dash-dark-btn is-sm" onClick={handleAddShort}>
                      + Qo'shish
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="dash-list dash-mt">
              {(data.youtubeShorts ?? []).map((short, idx) => {
                const isEditing = editingShortId === short.id;
                const videoId = extractYouTubeId(short.url);
                return (
                  <div className="dash-row-card-wrap" key={short.id}>
                    <div className="dash-row-card">
                      <div className="dash-row-left">
                        <div className="dash-row-thumb is-portrait">
                          {videoId ? (
                            <img
                              src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
                              alt={short.title}
                            />
                          ) : (
                            <span>YT</span>
                          )}
                        </div>
                        <div className="dash-row-info">
                          <div className="dash-row-title-line">
                            <strong>{short.title || "Nomsiz video"}</strong>
                            <span
                              className={
                                short.hidden
                                  ? "dash-status-badge is-hidden"
                                  : "dash-status-badge is-live"
                              }
                            >
                              • {short.hidden ? "Yashirin" : "Chop etilgan"}
                            </span>
                          </div>
                          <p>
                            {videoId ? `ID: ${videoId}` : "Noto'g'ri havola"} · Tartib:{" "}
                            {String(idx + 1).padStart(2, "0")}
                          </p>
                        </div>
                      </div>

                      <div className="dash-row-actions">
                        <button
                          type="button"
                          className="dash-icon-btn"
                          disabled={idx === 0}
                          onClick={() => moveShort(idx, -1)}
                          title="Yuqoriga"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          className="dash-icon-btn"
                          disabled={idx === (data.youtubeShorts?.length ?? 0) - 1}
                          onClick={() => moveShort(idx, 1)}
                          title="Pastga"
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          className="dash-action-btn"
                          onClick={() => setEditingShortId(isEditing ? null : short.id)}
                        >
                          {isEditing ? "Yopish" : "Tahrirlash"}
                        </button>
                        <button
                          type="button"
                          className="dash-action-btn"
                          onClick={() => toggleShortHidden(short.id)}
                        >
                          {short.hidden ? "Chop etish" : "Yashirish"}
                        </button>
                        <button
                          type="button"
                          className="dash-delete-btn"
                          onClick={() => deleteShort(short.id)}
                        >
                          O'chirish
                        </button>
                      </div>
                    </div>

                    {isEditing && (
                      <div className="dash-inline-editor">
                        <div className="dash-form-row-2">
                          <div className="dash-field">
                            <label className="dash-label">Video sarlavhasi</label>
                            <input
                              type="text"
                              value={short.title}
                              onChange={(e) =>
                                updateData((draft) => {
                                  draft.youtubeShorts[idx].title = e.target.value;
                                  return draft;
                                })
                              }
                            />
                          </div>
                          <div className="dash-field">
                            <label className="dash-label">YouTube Shorts havolasi</label>
                            <input
                              type="text"
                              value={short.url}
                              onChange={(e) =>
                                updateData((draft) => {
                                  draft.youtubeShorts[idx].url = e.target.value;
                                  return draft;
                                })
                              }
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* PAGE 6: SAYT SOZLAMALARI (ALOQA VA ZAXIRA) */}
        {activePage === "sozlamalar" && (
          <div className="dash-page">
            <header className="dash-page-header">
              <h1>Sayt sozlamalari</h1>
              <p>
                Telegram manzili, telefon raqami, pastki bog'lanish bloki yozuvlari va
                ma'lumotlar zaxira nusxasi.
              </p>
            </header>

            <div className="dash-panel-card">
              <h3 className="dash-card-title">Aloqa ma'lumotlari</h3>
              <p className="dash-card-sub">
                Saytdagi barcha "Buyurtma berish", "Telegramdan yozing" va telefon tugmalari
                shu ma'lumotlarga ulanadi.
              </p>

              <div className="dash-form-row-3 dash-mt">
                <div className="dash-field">
                  <label className="dash-label">Telegram Username (@ belgisisiz)</label>
                  <input
                    type="text"
                    placeholder="masalan: vinetka_uz"
                    value={data.settings.telegramUsername}
                    onChange={(e) => updateSettings("telegramUsername", e.target.value)}
                  />
                </div>
                <div className="dash-field">
                  <label className="dash-label">Telefon raqami</label>
                  <input
                    type="text"
                    placeholder="+998 90 123 45 67"
                    value={data.settings.phoneNumber}
                    onChange={(e) => updateSettings("phoneNumber", e.target.value)}
                  />
                </div>
                <div className="dash-field">
                  <label className="dash-label">Instagram sahifa havolasi</label>
                  <input
                    type="text"
                    value={data.settings.instagramUrl}
                    onChange={(e) => updateSettings("instagramUrl", e.target.value)}
                  />
                </div>
              </div>

              <hr className="dash-hr" />

              <h3 className="dash-card-title">Sahifa yakunidagi "Tezkor aloqa" bloki</h3>
              <div className="dash-form-row-2 dash-mt">
                <div className="dash-field">
                  <label className="dash-label">Sarlavha (1-qator)</label>
                  <input
                    type="text"
                    value={data.settings.contactTitleLine1}
                    onChange={(e) => updateSettings("contactTitleLine1", e.target.value)}
                  />
                </div>
                <div className="dash-field">
                  <label className="dash-label">Sarlavha (2-qator, to'q sariq)</label>
                  <input
                    type="text"
                    value={data.settings.contactTitleAccent}
                    onChange={(e) => updateSettings("contactTitleAccent", e.target.value)}
                  />
                </div>
              </div>

              <div className="dash-field">
                <label className="dash-label">Chaqiriq matni</label>
                <textarea
                  rows={2}
                  value={data.settings.contactDescription}
                  onChange={(e) => updateSettings("contactDescription", e.target.value)}
                />
              </div>

              <hr className="dash-hr" />

              <h3 className="dash-card-title">Xavfsizlik ({ALLOWED_ADMIN_EMAIL})</h3>
              <p className="dash-card-sub">
                Admin panelga faqat <strong>{ALLOWED_ADMIN_EMAIL}</strong> orqali kirish mumkin.
                Kirish parolini shu yerdan yangilashingiz mumkin.
              </p>

              <div className="dash-url-bar dash-mt" style={{ maxWidth: "420px" }}>
                <input
                  type="text"
                  value={newPasswordInput}
                  placeholder="Yangi parol..."
                  onChange={(e) => setNewPasswordInput(e.target.value)}
                />
                <button
                  type="button"
                  className="dash-dark-btn is-sm"
                  onClick={() => {
                    if (newPasswordInput.trim().length < 4) {
                      notify("Parol kamida 4 ta belgidan iborat bo'lsin");
                      return;
                    }
                    setAdminPassword(newPasswordInput);
                    notify("Admin paroli yangilandi ✓");
                  }}
                >
                  Parolni saqlash
                </button>
              </div>

              <hr className="dash-hr" />

              <h3 className="dash-card-title">Zaxira nusxa va tiklash</h3>
              <p className="dash-card-sub">
                Kiritilgan barcha rasmlar va yozuvlarni kompyuterga fayl sifatida saqlab
                qo'yishingiz yoki qayta yuklashingiz mumkin.
              </p>

              <div className="dash-row-actions dash-mt">
                <button type="button" className="dash-dark-btn is-sm" onClick={handleExportJSON}>
                  Zaxira nusxani yuklab olish (.JSON)
                </button>
                <button
                  type="button"
                  className="dash-action-btn"
                  onClick={() => importInputRef.current?.click()}
                >
                  Zaxira faylni yuklash (Import)
                </button>
                <input
                  ref={importInputRef}
                  type="file"
                  accept="application/json"
                  hidden
                  onChange={(e) => handleImportJSON(e.target.files)}
                />
                <button type="button" className="dash-delete-btn" onClick={handleResetAll}>
                  Dastlabki holatga qaytarish
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
