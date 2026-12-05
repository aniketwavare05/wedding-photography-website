import {
  Aperture,
  CalendarCheck,
  Check,
  Eye,
  EyeOff,
  FileText,
  FolderPlus,
  ImagePlus,
  LayoutDashboard,
  LogOut,
  MessageSquareHeart,
  Package as PackageIcon,
  Plus,
  Search,
  Settings,
  Star,
  Trash2,
  Upload,
  X
} from 'lucide-react';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSite } from '../context/SiteContext';
import { apiRequest } from '../lib/api';
import {
  BookingRecord,
  BookingStatus,
  ContactEnquiryRecord,
  CustomerReview,
  GalleryCategory,
  GalleryPhoto,
  WebsiteSettings,
  WeddingPackage,
  WeddingStory
} from '../types';

type TabKey = 'overview' | 'gallery' | 'bookings' | 'packages' | 'reviews' | 'website';

interface OverviewStats {
  totalEnquiries: number;
  totalBookings: number;
  confirmedBookings: number;
  pendingEnquiries: number;
  totalGalleryPhotos: number;
  totalCustomerReviews: number;
  pendingReviews: number;
  contactEnquiries: number;
  newsletterSubscribers: number;
}

const BOOKING_STATUSES: BookingStatus[] = [
  'New Enquiry',
  'Contacted',
  'Confirmed',
  'Completed',
  'Cancelled'
];

export function AdminDashboardPage() {
  const { admin, logout } = useAuth();
  const { notify, refreshData } = useSite();

  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [loading, setLoading] = useState(true);

  // Admin state
  const [overview, setOverview] = useState<{
    stats: OverviewStats;
    storageProvider: string;
    recentBookings: BookingRecord[];
  } | null>(null);
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [categories, setCategories] = useState<GalleryCategory[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [enquiries, setEnquiries] = useState<ContactEnquiryRecord[]>([]);
  const [packages, setPackages] = useState<WeddingPackage[]>([]);
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [stories, setStories] = useState<WeddingStory[]>([]);
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);

  // Gallery upload & edit state
  const [uploadFiles, setUploadFiles] = useState<FileList | null>(null);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadDescription, setUploadDescription] = useState('');
  const [uploadCategory, setUploadCategory] = useState('Wedding Photography');
  const [uploadAspect, setUploadAspect] = useState<'portrait' | 'landscape' | 'square'>('portrait');
  const [uploadFeatured, setUploadFeatured] = useState(false);
  const [uploadPublished, setUploadPublished] = useState(true);
  const [uploadVideoUrl, setUploadVideoUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingPhoto, setEditingPhoto] = useState<GalleryPhoto | null>(null);

  // Booking filter state
  const [bookingStatusFilter, setBookingStatusFilter] = useState('All');
  const [bookingSearch, setBookingSearch] = useState('');

  // New package state
  const [showAddPkg, setShowAddPkg] = useState(false);
  const [newPkg, setNewPkg] = useState({
    name: '',
    price: 75000,
    tagline: '',
    featuresText: 'Traditional Photography\nCandid Photography\n30-Page Photobook Album',
    isPopular: false
  });
  const [editingPkg, setEditingPkg] = useState<WeddingPackage | null>(null);

  // New story state
  const [newStory, setNewStory] = useState({
    coupleNames: '',
    weddingDate: '',
    location: '',
    coverImage: '/images/hero-wedding.jpg',
    shortSummary: '',
    description: '',
    highlightVideoUrl: ''
  });

  const loadAllAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, gal, cat, bks, enq, pkgs, revs, st, setRes] = await Promise.all([
        apiRequest<{ stats: OverviewStats; storageProvider: string; recentBookings: BookingRecord[] }>(
          '/api/admin/overview'
        ),
        apiRequest<{ photos: GalleryPhoto[] }>('/api/admin/gallery'),
        apiRequest<{ categories: GalleryCategory[] }>('/api/admin/categories'),
        apiRequest<{ bookings: BookingRecord[] }>('/api/bookings'),
        apiRequest<{ enquiries: ContactEnquiryRecord[] }>('/api/contact/enquiries'),
        apiRequest<{ packages: WeddingPackage[] }>('/api/admin/packages'),
        apiRequest<{ reviews: CustomerReview[] }>('/api/reviews'),
        apiRequest<{ stories: WeddingStory[] }>('/api/admin/stories'),
        apiRequest<{ settings: WebsiteSettings }>('/api/admin/settings')
      ]);

      setOverview(ov);
      setPhotos(gal.photos);
      setCategories(cat.categories);
      setBookings(bks.bookings);
      setEnquiries(enq.enquiries);
      setPackages(pkgs.packages);
      setReviews(revs.reviews);
      setStories(st.stories);
      setSettings(setRes.settings);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to load dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  // Upload photo(s) or video
  const handleMediaUpload = async (e: FormEvent) => {
    e.preventDefault();
    if ((!uploadFiles || uploadFiles.length === 0) && !uploadVideoUrl.trim()) {
      notify('Please select photos/videos or provide a video URL.', 'error');
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      if (uploadFiles) {
        Array.from(uploadFiles).forEach((f) => fd.append('files', f));
      }
      fd.append('title', uploadTitle);
      fd.append('description', uploadDescription);
      fd.append('category', uploadCategory);
      fd.append('aspectRatio', uploadAspect);
      fd.append('isFeatured', String(uploadFeatured));
      fd.append('isPublished', String(uploadPublished));
      if (uploadVideoUrl.trim()) fd.append('videoUrl', uploadVideoUrl.trim());

      await apiRequest('/api/admin/gallery/upload', { method: 'POST', body: fd });
      notify('Media uploaded and saved!', 'success');
      setUploadFiles(null);
      setUploadTitle('');
      setUploadDescription('');
      setUploadVideoUrl('');
      await Promise.all([loadAllAdminData(), refreshData()]);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleTogglePhotoField = async (
    id: string,
    field: 'isPublished' | 'isFeatured',
    value: boolean
  ) => {
    try {
      await apiRequest(`/api/admin/gallery/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ [field]: value })
      });
      await Promise.all([loadAllAdminData(), refreshData()]);
      notify('Gallery item updated.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed', 'error');
    }
  };

  const handleSavePhotoEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingPhoto) return;
    try {
      await apiRequest(`/api/admin/gallery/${editingPhoto._id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: editingPhoto.title,
          description: editingPhoto.description,
          category: editingPhoto.category
        })
      });
      setEditingPhoto(null);
      await Promise.all([loadAllAdminData(), refreshData()]);
      notify('Photo details updated.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed', 'error');
    }
  };

  const handleDeletePhoto = async (id: string) => {
    if (!confirm('Delete this media item permanently?')) return;
    try {
      await apiRequest(`/api/admin/gallery/${id}`, { method: 'DELETE' });
      await Promise.all([loadAllAdminData(), refreshData()]);
      notify('Media item deleted.', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  const handleCreateCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    try {
      await apiRequest('/api/admin/categories', {
        method: 'POST',
        body: JSON.stringify({ name: newCategoryName.trim() })
      });
      setNewCategoryName('');
      await Promise.all([loadAllAdminData(), refreshData()]);
      notify('Category added.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not add category', 'error');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    try {
      await apiRequest(`/api/admin/categories/${id}`, { method: 'DELETE' });
      await Promise.all([loadAllAdminData(), refreshData()]);
      notify('Category deleted.', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  // Bookings actions
  const handleBookingStatus = async (id: string, status: BookingStatus) => {
    try {
      await apiRequest(`/api/bookings/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      await loadAllAdminData();
      notify(`Booking marked as ${status}.`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed', 'error');
    }
  };

  const handleDeleteBooking = async (id: string) => {
    if (!confirm('Delete this booking enquiry?')) return;
    try {
      await apiRequest(`/api/bookings/${id}`, { method: 'DELETE' });
      await loadAllAdminData();
      notify('Booking enquiry deleted.', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  // Package actions
  const handleAddPackage = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const features = newPkg.featuresText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      await apiRequest('/api/admin/packages', {
        method: 'POST',
        body: JSON.stringify({
          name: newPkg.name,
          price: Number(newPkg.price),
          tagline: newPkg.tagline,
          features,
          isPopular: newPkg.isPopular
        })
      });
      setShowAddPkg(false);
      await Promise.all([loadAllAdminData(), refreshData()]);
      notify('New package created.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to create package', 'error');
    }
  };

  const handleSavePackageEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingPkg) return;
    try {
      await apiRequest(`/api/admin/packages/${editingPkg._id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name: editingPkg.name,
          price: Number(editingPkg.price),
          priceFormatted: editingPkg.priceFormatted,
          tagline: editingPkg.tagline,
          description: editingPkg.description,
          features: editingPkg.features,
          isPopular: editingPkg.isPopular,
          isActive: editingPkg.isActive
        })
      });
      setEditingPkg(null);
      await Promise.all([loadAllAdminData(), refreshData()]);
      notify('Package updated.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed', 'error');
    }
  };

  // Review actions
  const handleReviewStatus = async (id: string, status: 'approved' | 'rejected' | 'pending') => {
    try {
      await apiRequest(`/api/reviews/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      await Promise.all([loadAllAdminData(), refreshData()]);
      notify(`Review ${status}.`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Action failed', 'error');
    }
  };

  const handleDeleteReview = async (id: string) => {
    if (!confirm('Delete this review permanently?')) return;
    try {
      await apiRequest(`/api/reviews/${id}`, { method: 'DELETE' });
      await Promise.all([loadAllAdminData(), refreshData()]);
      notify('Review deleted.', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  // Website Settings save
  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    try {
      await apiRequest('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settings)
      });
      await refreshData();
      notify('Website content & settings saved!', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save settings', 'error');
    }
  };

  const handleAddStory = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/stories', {
        method: 'POST',
        body: JSON.stringify({
          ...newStory,
          galleryImages: [newStory.coverImage]
        })
      });
      setNewStory({
        coupleNames: '',
        weddingDate: '',
        location: '',
        coverImage: '/images/hero-wedding.jpg',
        shortSummary: '',
        description: '',
        highlightVideoUrl: ''
      });
      await Promise.all([loadAllAdminData(), refreshData()]);
      notify('Wedding story published!', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not create story', 'error');
    }
  };

  const handleDeleteStory = async (id: string) => {
    try {
      await apiRequest(`/api/admin/stories/${id}`, { method: 'DELETE' });
      await Promise.all([loadAllAdminData(), refreshData()]);
      notify('Story removed.', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (bookingStatusFilter !== 'All' && b.status !== bookingStatusFilter) return false;
    if (bookingSearch.trim()) {
      const q = bookingSearch.toLowerCase();
      return (
        b.customerName.toLowerCase().includes(q) ||
        b.phone.toLowerCase().includes(q) ||
        b.email.toLowerCase().includes(q) ||
        b.eventLocation.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const TABS: Array<{ key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'gallery', label: 'Photos & Videos', icon: ImagePlus },
    { key: 'bookings', label: 'Bookings', icon: CalendarCheck },
    { key: 'packages', label: 'Packages', icon: PackageIcon },
    { key: 'reviews', label: 'Reviews', icon: MessageSquareHeart },
    { key: 'website', label: 'Website & Content', icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-[#F8F5F0] text-[#171514]">
      {/* Top Studio Header */}
      <header className="bg-[#171514] text-[#F8F5F0] border-b border-[#B89B72]/30 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-full border border-[#B89B72]/50 text-[#B89B72]">
              <Aperture className="w-5 h-5" />
            </span>
            <div>
              <h1 className="font-serif text-xl sm:text-2xl tracking-[0.12em]">
                WIDELENSBY AMOL <span className="text-[#B89B72] text-sm">ADMIN</span>
              </h1>
              <p className="text-[11px] text-[#D8C8BC]/75">
                Signed in as {admin?.name} ({admin?.email})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="px-4 py-2 rounded-full border border-white/25 text-xs uppercase tracking-wider hover:border-[#B89B72] transition-colors"
            >
              View Live Site
            </Link>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#B89B72] text-white text-xs uppercase tracking-wider font-semibold hover:bg-white hover:text-[#171514] transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2 overflow-x-auto pb-3">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setActiveTab(t.key)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs uppercase tracking-wider font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#B89B72] text-white'
                    : 'bg-white/5 text-[#D8C8BC] hover:bg-white/15'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="py-20 text-center text-sm text-[#6E6259]">Loading studio workspace...</div>
        ) : (
          <>
            {/* ---------------- TAB 1: OVERVIEW ---------------- */}
            {activeTab === 'overview' && overview && (
              <div className="space-y-8">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                  {[
                    { label: 'Total Enquiries', value: overview.stats.totalEnquiries },
                    { label: 'Total Bookings', value: overview.stats.totalBookings },
                    { label: 'Confirmed', value: overview.stats.confirmedBookings },
                    { label: 'Pending Enquiries', value: overview.stats.pendingEnquiries },
                    { label: 'Gallery Media', value: overview.stats.totalGalleryPhotos },
                    { label: 'Customer Reviews', value: overview.stats.totalCustomerReviews }
                  ].map((card) => (
                    <div
                      key={card.label}
                      className="p-5 rounded-2xl bg-white border border-[#D8C8BC] shadow-sm"
                    >
                      <p className="text-[11px] uppercase tracking-wider text-[#6E6259] font-semibold">
                        {card.label}
                      </p>
                      <p className="font-serif text-4xl mt-2 text-[#171514]">{card.value}</p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-[#D8C8BC] shadow-sm">
                    <h2 className="font-serif text-2xl mb-4">Recent Booking Enquiries</h2>
                    {overview.recentBookings.length === 0 ? (
                      <p className="text-sm text-[#6E6259]">No booking enquiries received yet.</p>
                    ) : (
                      <div className="divide-y divide-[#EFE9E0]">
                        {overview.recentBookings.map((b) => (
                          <div key={b._id} className="py-3 flex items-center justify-between gap-4">
                            <div>
                              <p className="font-semibold text-sm">{b.customerName}</p>
                              <p className="text-xs text-[#6E6259]">
                                {b.selectedPackage} • {b.weddingDate} • {b.eventLocation}
                              </p>
                            </div>
                            <span className="px-3 py-1 rounded-full bg-[#EFE9E0] text-xs font-medium">
                              {b.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="bg-[#171514] text-[#F8F5F0] rounded-3xl p-6 space-y-4">
                    <h2 className="font-serif text-2xl">Studio Status</h2>
                    <div className="space-y-2 text-sm text-[#D8C8BC]">
                      <p>
                        <strong className="text-white">Media Storage:</strong> {overview.storageProvider}
                      </p>
                      <p>
                        <strong className="text-white">Pending Reviews:</strong>{' '}
                        {overview.stats.pendingReviews} awaiting moderation
                      </p>
                      <p>
                        <strong className="text-white">Newsletter Subscribers:</strong>{' '}
                        {overview.stats.newsletterSubscribers}
                      </p>
                      <p>
                        <strong className="text-white">Contact Form Messages:</strong>{' '}
                        {overview.stats.contactEnquiries}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ---------------- TAB 2: GALLERY & CATEGORIES ---------------- */}
            {activeTab === 'gallery' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Upload Form */}
                  <form
                    onSubmit={handleMediaUpload}
                    className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-[#D8C8BC] space-y-4"
                  >
                    <h2 className="font-serif text-2xl flex items-center gap-2">
                      <Upload className="w-5 h-5 text-[#B89B72]" />
                      <span>Upload Photos or Videos</span>
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs uppercase tracking-wider font-semibold mb-1">
                          Title
                        </label>
                        <input
                          value={uploadTitle}
                          onChange={(e) => setUploadTitle(e.target.value)}
                          placeholder="e.g., Sunset Courtyard Portrait"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs uppercase tracking-wider font-semibold mb-1">
                          Category
                        </label>
                        <select
                          value={uploadCategory}
                          onChange={(e) => setUploadCategory(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm"
                        >
                          {categories.map((c) => (
                            <option key={c._id} value={c.name}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-wider font-semibold mb-1">
                        Description
                      </label>
                      <input
                        value={uploadDescription}
                        onChange={(e) => setUploadDescription(e.target.value)}
                        placeholder="Short story or camera note"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs uppercase tracking-wider font-semibold mb-1">
                          Select Photos / Videos (Multi-Upload)
                        </label>
                        <input
                          type="file"
                          multiple
                          accept="image/*,video/mp4,video/webm,video/quicktime"
                          onChange={(e) => setUploadFiles(e.target.files)}
                          className="w-full text-xs file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-[#171514] file:text-white hover:file:bg-[#B89B72]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs uppercase tracking-wider font-semibold mb-1">
                          Or Video URL (Optional)
                        </label>
                        <input
                          value={uploadVideoUrl}
                          onChange={(e) => setUploadVideoUrl(e.target.value)}
                          placeholder="https://.../highlight.mp4"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-6 text-xs pt-1">
                      <select
                        value={uploadAspect}
                        onChange={(e) =>
                          setUploadAspect(e.target.value as 'portrait' | 'landscape' | 'square')
                        }
                        className="px-3 py-1.5 rounded-lg bg-[#F8F5F0] border border-[#D8C8BC]"
                      >
                        <option value="portrait">Portrait</option>
                        <option value="landscape">Landscape</option>
                        <option value="square">Square</option>
                      </select>

                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={uploadFeatured}
                          onChange={(e) => setUploadFeatured(e.target.checked)}
                          className="accent-[#B89B72]"
                        />
                        <span>Set as Featured</span>
                      </label>

                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={uploadPublished}
                          onChange={(e) => setUploadPublished(e.target.checked)}
                          className="accent-[#B89B72]"
                        />
                        <span>Publish Immediately</span>
                      </label>
                    </div>

                    <button
                      type="submit"
                      disabled={uploading}
                      className="px-7 py-3 rounded-full bg-[#171514] text-white text-xs uppercase tracking-widest font-semibold hover:bg-[#B89B72] transition-colors disabled:opacity-60"
                    >
                      {uploading ? 'Uploading Media...' : 'Upload to Portfolio'}
                    </button>
                  </form>

                  {/* Category Management */}
                  <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-[#D8C8BC] space-y-4">
                    <h2 className="font-serif text-2xl flex items-center gap-2">
                      <FolderPlus className="w-5 h-5 text-[#B89B72]" />
                      <span>Manage Categories</span>
                    </h2>
                    <form onSubmit={handleCreateCategory} className="flex gap-2">
                      <input
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        placeholder="New category name"
                        className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2.5 rounded-xl bg-[#B89B72] text-white text-xs font-semibold"
                      >
                        Add
                      </button>
                    </form>
                    <div className="flex flex-wrap gap-2 max-h-60 overflow-y-auto pt-2">
                      {categories.map((cat) => (
                        <span
                          key={cat._id}
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F8F5F0] border border-[#D8C8BC] text-xs"
                        >
                          <span>{cat.name}</span>
                          <button
                            type="button"
                            onClick={() => handleDeleteCategory(cat._id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Gallery Items Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {photos.map((photo) => (
                    <div
                      key={photo._id}
                      className="bg-white rounded-2xl overflow-hidden border border-[#D8C8BC] shadow-sm flex flex-col justify-between"
                    >
                      <div className="relative h-52 bg-[#171514]">
                        <img
                          src={
                            photo.mediaType === 'video'
                              ? photo.thumbnailUrl || '/images/traditional-mandap.jpg'
                              : photo.url
                          }
                          alt={photo.title}
                          className="w-full h-full object-cover"
                        />
                        <span
                          className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] uppercase font-semibold ${
                            photo.isPublished
                              ? 'bg-emerald-600 text-white'
                              : 'bg-zinc-700 text-white'
                          }`}
                        >
                          {photo.isPublished ? 'Published' : 'Hidden'}
                        </span>
                      </div>
                      <div className="p-4 space-y-2">
                        <p className="text-[10px] uppercase tracking-wider text-[#B89B72] font-semibold">
                          {photo.category} • {photo.mediaType}
                        </p>
                        <h3 className="font-serif text-lg leading-snug">{photo.title}</h3>
                        <div className="flex flex-wrap items-center gap-1.5 pt-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleTogglePhotoField(photo._id, 'isPublished', !photo.isPublished)
                            }
                            className="px-2.5 py-1 rounded-lg bg-[#F8F5F0] border border-[#D8C8BC] text-[11px] inline-flex items-center gap-1"
                          >
                            {photo.isPublished ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                            <span>{photo.isPublished ? 'Hide' : 'Publish'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleTogglePhotoField(photo._id, 'isFeatured', !photo.isFeatured)
                            }
                            className={`px-2.5 py-1 rounded-lg border text-[11px] inline-flex items-center gap-1 ${
                              photo.isFeatured
                                ? 'bg-[#B89B72] text-white border-[#B89B72]'
                                : 'bg-[#F8F5F0] border-[#D8C8BC]'
                            }`}
                          >
                            <Star className="w-3 h-3" />
                            <span>Featured</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingPhoto(photo)}
                            className="px-2.5 py-1 rounded-lg bg-[#F8F5F0] border border-[#D8C8BC] text-[11px]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePhoto(photo._id)}
                            className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 ml-auto"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Edit Photo Modal */}
                {editingPhoto && (
                  <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
                    <form
                      onSubmit={handleSavePhotoEdit}
                      className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4"
                    >
                      <h3 className="font-serif text-2xl">Edit Media Details</h3>
                      <input
                        value={editingPhoto.title}
                        onChange={(e) =>
                          setEditingPhoto({ ...editingPhoto, title: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8C8BC] text-sm"
                      />
                      <select
                        value={editingPhoto.category}
                        onChange={(e) =>
                          setEditingPhoto({ ...editingPhoto, category: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8C8BC] text-sm"
                      >
                        {categories.map((c) => (
                          <option key={c._id} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                      <textarea
                        rows={3}
                        value={editingPhoto.description}
                        onChange={(e) =>
                          setEditingPhoto({ ...editingPhoto, description: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8C8BC] text-sm"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingPhoto(null)}
                          className="px-4 py-2 rounded-full border border-[#D8C8BC] text-xs"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-5 py-2 rounded-full bg-[#171514] text-white text-xs"
                        >
                          Save Changes
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            )}

            {/* ---------------- TAB 3: BOOKINGS & ENQUIRIES ---------------- */}
            {activeTab === 'bookings' && (
              <div className="space-y-8">
                <div className="bg-white rounded-3xl p-6 border border-[#D8C8BC] space-y-5">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <h2 className="font-serif text-2xl">Wedding Booking Enquiries</h2>
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="relative">
                        <Search className="w-4 h-4 text-[#6E6259] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          value={bookingSearch}
                          onChange={(e) => setBookingSearch(e.target.value)}
                          placeholder="Search name, phone, city..."
                          className="pl-9 pr-3 py-2 rounded-full bg-[#F8F5F0] border border-[#D8C8BC] text-xs"
                        />
                      </div>
                      <select
                        value={bookingStatusFilter}
                        onChange={(e) => setBookingStatusFilter(e.target.value)}
                        className="px-3.5 py-2 rounded-full bg-[#F8F5F0] border border-[#D8C8BC] text-xs"
                      >
                        <option value="All">All Statuses</option>
                        {BOOKING_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {filteredBookings.length === 0 ? (
                    <p className="text-sm text-[#6E6259] py-6">No bookings match your filters.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="border-b border-[#D8C8BC] text-[11px] uppercase tracking-wider text-[#6E6259]">
                            <th className="py-3 pr-4">Client</th>
                            <th className="py-3 pr-4">Event &amp; Date</th>
                            <th className="py-3 pr-4">Package &amp; Budget</th>
                            <th className="py-3 pr-4">Status</th>
                            <th className="py-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EFE9E0]">
                          {filteredBookings.map((b) => (
                            <tr key={b._id}>
                              <td className="py-4 pr-4">
                                <p className="font-semibold">{b.customerName}</p>
                                <p className="text-xs text-[#6E6259]">{b.phone} • {b.email}</p>
                              </td>
                              <td className="py-4 pr-4">
                                <p className="font-medium">{b.eventType}</p>
                                <p className="text-xs text-[#6E6259]">
                                  {b.weddingDate} • {b.eventLocation}
                                </p>
                              </td>
                              <td className="py-4 pr-4">
                                <p className="font-medium text-[#B89B72]">{b.selectedPackage}</p>
                                <p className="text-xs text-[#6E6259]">{b.estimatedBudget}</p>
                              </td>
                              <td className="py-4 pr-4">
                                <select
                                  value={b.status}
                                  onChange={(e) =>
                                    handleBookingStatus(b._id, e.target.value as BookingStatus)
                                  }
                                  className="px-3 py-1.5 rounded-full bg-[#F8F5F0] border border-[#D8C8BC] text-xs font-medium"
                                >
                                  {BOOKING_STATUSES.map((s) => (
                                    <option key={s} value={s}>
                                      {s}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="py-4 text-right">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteBooking(b._id)}
                                  className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* General Contact Enquiries */}
                <div className="bg-white rounded-3xl p-6 border border-[#D8C8BC] space-y-4">
                  <h2 className="font-serif text-2xl">Direct Contact Messages</h2>
                  {enquiries.length === 0 ? (
                    <p className="text-sm text-[#6E6259]">No direct contact messages yet.</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {enquiries.map((enq) => (
                        <div key={enq._id} className="p-4 rounded-2xl bg-[#F8F5F0] border border-[#D8C8BC]/60 space-y-1">
                          <div className="flex justify-between">
                            <p className="font-semibold text-sm">{enq.name}</p>
                            <span className="text-[11px] text-[#B89B72]">{enq.phone}</span>
                          </div>
                          <p className="text-xs text-[#6E6259]">{enq.email} • {enq.subject}</p>
                          <p className="text-sm text-[#2A2522] pt-1">{enq.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ---------------- TAB 4: PACKAGES ---------------- */}
            {activeTab === 'packages' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-3xl">Manage Wedding Packages</h2>
                  <button
                    type="button"
                    onClick={() => setShowAddPkg((p) => !p)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#171514] text-white text-xs uppercase tracking-wider font-semibold"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Package</span>
                  </button>
                </div>

                {showAddPkg && (
                  <form
                    onSubmit={handleAddPackage}
                    className="bg-white rounded-3xl p-6 border border-[#D8C8BC] space-y-4"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <input
                        required
                        value={newPkg.name}
                        onChange={(e) => setNewPkg({ ...newPkg, name: e.target.value })}
                        placeholder="Package Name"
                        className="px-3.5 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm"
                      />
                      <input
                        type="number"
                        required
                        value={newPkg.price}
                        onChange={(e) => setNewPkg({ ...newPkg, price: Number(e.target.value) })}
                        placeholder="Price in INR"
                        className="px-3.5 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm"
                      />
                      <input
                        value={newPkg.tagline}
                        onChange={(e) => setNewPkg({ ...newPkg, tagline: e.target.value })}
                        placeholder="Tagline"
                        className="px-3.5 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm"
                      />
                    </div>
                    <textarea
                      rows={4}
                      value={newPkg.featuresText}
                      onChange={(e) => setNewPkg({ ...newPkg, featuresText: e.target.value })}
                      placeholder="One feature per line"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm"
                    />
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-full bg-[#B89B72] text-white text-xs uppercase tracking-wider font-semibold"
                    >
                      Save New Package
                    </button>
                  </form>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {packages.map((pkg) => (
                    <div
                      key={pkg._id}
                      className="bg-white rounded-3xl p-6 border border-[#D8C8BC] flex flex-col justify-between space-y-4"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs uppercase tracking-wider text-[#B89B72] font-semibold">
                            {pkg.isActive ? 'Active' : 'Inactive'} {pkg.isPopular ? '• Popular' : ''}
                          </span>
                        </div>
                        <h3 className="font-serif text-3xl mt-1">{pkg.name}</h3>
                        <p className="font-serif text-2xl text-[#B89B72]">{pkg.priceFormatted}</p>
                        <ul className="mt-4 space-y-1.5 text-xs text-[#574E47]">
                          {pkg.features.map((f, i) => (
                            <li key={i} className="flex items-center gap-1.5">
                              <Check className="w-3.5 h-3.5 text-[#B89B72]" />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditingPkg(pkg)}
                        className="w-full py-2.5 rounded-full border border-[#171514] text-xs uppercase tracking-wider font-semibold hover:bg-[#171514] hover:text-white transition-colors"
                      >
                        Edit Price &amp; Features
                      </button>
                    </div>
                  ))}
                </div>

                {editingPkg && (
                  <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
                    <form
                      onSubmit={handleSavePackageEdit}
                      className="bg-white rounded-3xl p-6 max-w-lg w-full space-y-4"
                    >
                      <h3 className="font-serif text-2xl">Edit {editingPkg.name}</h3>
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          value={editingPkg.name}
                          onChange={(e) => setEditingPkg({ ...editingPkg, name: e.target.value })}
                          className="px-3.5 py-2 rounded-xl border border-[#D8C8BC] text-sm"
                        />
                        <input
                          type="number"
                          value={editingPkg.price}
                          onChange={(e) => {
                            const price = Number(e.target.value);
                            setEditingPkg({
                              ...editingPkg,
                              price,
                              priceFormatted: `₹${price.toLocaleString('en-IN')}`
                            });
                          }}
                          className="px-3.5 py-2 rounded-xl border border-[#D8C8BC] text-sm"
                        />
                      </div>
                      <input
                        value={editingPkg.tagline}
                        onChange={(e) => setEditingPkg({ ...editingPkg, tagline: e.target.value })}
                        placeholder="Tagline"
                        className="w-full px-3.5 py-2 rounded-xl border border-[#D8C8BC] text-sm"
                      />
                      <div>
                        <label className="block text-xs font-semibold mb-1">
                          Package Features (one per line)
                        </label>
                        <textarea
                          rows={7}
                          value={editingPkg.features.join('\n')}
                          onChange={(e) =>
                            setEditingPkg({
                              ...editingPkg,
                              features: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean)
                            })
                          }
                          className="w-full px-3.5 py-2 rounded-xl border border-[#D8C8BC] text-sm"
                        />
                      </div>
                      <div className="flex items-center gap-6 text-xs">
                        <label className="inline-flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={editingPkg.isPopular}
                            onChange={(e) =>
                              setEditingPkg({ ...editingPkg, isPopular: e.target.checked })
                            }
                          />
                          <span>Highlight as Most Popular</span>
                        </label>
                        <label className="inline-flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={editingPkg.isActive}
                            onChange={(e) =>
                              setEditingPkg({ ...editingPkg, isActive: e.target.checked })
                            }
                          />
                          <span>Active</span>
                        </label>
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingPkg(null)}
                          className="px-4 py-2 rounded-full border border-[#D8C8BC] text-xs"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-5 py-2 rounded-full bg-[#171514] text-white text-xs"
                        >
                          Save Package
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            )}

            {/* ---------------- TAB 5: REVIEWS MODERATION ---------------- */}
            {activeTab === 'reviews' && (
              <div className="space-y-6">
                <h2 className="font-serif text-3xl">Customer Feedback &amp; Moderation</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {reviews.map((rev) => (
                    <div
                      key={rev._id}
                      className="bg-white rounded-2xl p-6 border border-[#D8C8BC] space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-serif text-xl">{rev.customerName}</h3>
                          <p className="text-xs text-[#6E6259]">
                            {rev.email} • {rev.rating} Stars
                          </p>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-[11px] uppercase font-semibold ${
                            rev.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : rev.status === 'rejected'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {rev.status}
                        </span>
                      </div>
                      <p className="text-sm text-[#2A2522]">“{rev.message}”</p>
                      <div className="flex flex-wrap items-center gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => handleReviewStatus(rev._id, 'approved')}
                          className="px-4 py-1.5 rounded-full bg-emerald-700 text-white text-xs font-semibold"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReviewStatus(rev._id, 'rejected')}
                          className="px-4 py-1.5 rounded-full bg-amber-700 text-white text-xs font-semibold"
                        >
                          Reject
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteReview(rev._id)}
                          className="px-3 py-1.5 rounded-full border border-red-200 text-red-600 text-xs ml-auto"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ---------------- TAB 6: WEBSITE & STORIES ---------------- */}
            {activeTab === 'website' && settings && (
              <div className="space-y-8">
                <form
                  onSubmit={handleSaveSettings}
                  className="bg-white rounded-3xl p-6 sm:p-8 border border-[#D8C8BC] space-y-6"
                >
                  <h2 className="font-serif text-3xl flex items-center gap-2">
                    <FileText className="w-6 h-6 text-[#B89B72]" />
                    <span>Website Content, Statistics &amp; Contact Settings</span>
                  </h2>

                  {/* Hero Settings */}
                  <div className="space-y-3 pt-2 border-t border-[#EFE9E0]">
                    <h3 className="text-xs uppercase tracking-widest text-[#B89B72] font-semibold">
                      Hero Section
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input
                        value={settings.hero.title}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            hero: { ...settings.hero, title: e.target.value }
                          })
                        }
                        placeholder="Hero Title"
                        className="px-3.5 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm"
                      />
                      <input
                        value={settings.hero.tagline}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            hero: { ...settings.hero, tagline: e.target.value }
                          })
                        }
                        placeholder="Tagline"
                        className="px-3.5 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm"
                      />
                    </div>
                  </div>

                  {/* About & Configurable Counters */}
                  <div className="space-y-3 pt-4 border-t border-[#EFE9E0]">
                    <h3 className="text-xs uppercase tracking-widest text-[#B89B72] font-semibold">
                      About Us &amp; Configurable Statistics
                    </h3>
                    <input
                      value={settings.about.heading}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          about: { ...settings.about, heading: e.target.value }
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm"
                    />
                    <textarea
                      rows={2}
                      value={settings.about.leadText}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          about: { ...settings.about, leadText: e.target.value }
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm"
                    />
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {[
                        { key: 'yearsExperience', label: 'Years of Experience' },
                        { key: 'weddingsCaptured', label: 'Weddings Captured' },
                        { key: 'preWeddingShoots', label: 'Pre-Wedding Shoots' },
                        { key: 'happyClients', label: 'Happy Clients' }
                      ].map((stat) => (
                        <div key={stat.key}>
                          <label className="block text-[11px] font-semibold text-[#574E47] mb-1">
                            {stat.label}
                          </label>
                          <input
                            type="number"
                            value={
                              settings.about.stats[
                                stat.key as keyof typeof settings.about.stats
                              ]
                            }
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                about: {
                                  ...settings.about,
                                  stats: {
                                    ...settings.about.stats,
                                    [stat.key]: Number(e.target.value)
                                  }
                                }
                              })
                            }
                            className="w-full px-3.5 py-2 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Vision & Mission */}
                  <div className="space-y-3 pt-4 border-t border-[#EFE9E0]">
                    <h3 className="text-xs uppercase tracking-widest text-[#B89B72] font-semibold">
                      Vision &amp; Mission
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <textarea
                        rows={3}
                        value={settings.visionMission.visionText}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            visionMission: {
                              ...settings.visionMission,
                              visionText: e.target.value
                            }
                          })
                        }
                        className="px-3.5 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm"
                      />
                      <textarea
                        rows={3}
                        value={settings.visionMission.missionText}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            visionMission: {
                              ...settings.visionMission,
                              missionText: e.target.value
                            }
                          })
                        }
                        className="px-3.5 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm"
                      />
                    </div>
                  </div>

                  {/* Contact & Social */}
                  <div className="space-y-3 pt-4 border-t border-[#EFE9E0]">
                    <h3 className="text-xs uppercase tracking-widest text-[#B89B72] font-semibold">
                      Contact Details &amp; Social Links
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <input
                        value={settings.contact.phoneDisplay}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            contact: { ...settings.contact, phoneDisplay: e.target.value }
                          })
                        }
                        placeholder="Display Phone"
                        className="px-3.5 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm"
                      />
                      <input
                        value={settings.contact.whatsappNumber}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            contact: { ...settings.contact, whatsappNumber: e.target.value }
                          })
                        }
                        placeholder="WhatsApp digits (e.g. 919284172916)"
                        className="px-3.5 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm"
                      />
                      <input
                        value={settings.contact.instagramUrl}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            contact: { ...settings.contact, instagramUrl: e.target.value }
                          })
                        }
                        placeholder="Instagram URL"
                        className="px-3.5 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm"
                      />
                      <input
                        value={settings.contact.location}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            contact: { ...settings.contact, location: e.target.value }
                          })
                        }
                        placeholder="Studio Location"
                        className="md:col-span-2 px-3.5 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm"
                      />
                      <input
                        value={settings.contact.email}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            contact: { ...settings.contact, email: e.target.value }
                          })
                        }
                        placeholder="Studio Email"
                        className="px-3.5 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm"
                      />
                    </div>
                  </div>

                  {/* Terms & Conditions Editor */}
                  <div className="space-y-3 pt-4 border-t border-[#EFE9E0]">
                    <h3 className="text-xs uppercase tracking-widest text-[#B89B72] font-semibold">
                      Editable Terms &amp; Conditions
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {settings.termsAndConditions.map((sec, idx) => (
                        <div key={idx} className="p-4 rounded-2xl bg-[#F8F5F0] border border-[#D8C8BC] space-y-2">
                          <input
                            value={sec.title}
                            onChange={(e) => {
                              const copy = [...settings.termsAndConditions];
                              copy[idx] = { ...copy[idx], title: e.target.value };
                              setSettings({ ...settings, termsAndConditions: copy });
                            }}
                            className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#D8C8BC] text-xs font-semibold"
                          />
                          <textarea
                            rows={3}
                            value={sec.points.join('\n')}
                            onChange={(e) => {
                              const copy = [...settings.termsAndConditions];
                              copy[idx] = {
                                ...copy[idx],
                                points: e.target.value.split('\n').filter(Boolean)
                              };
                              setSettings({ ...settings, termsAndConditions: copy });
                            }}
                            className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#D8C8BC] text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="px-8 py-3.5 rounded-full bg-[#171514] text-white text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#B89B72] transition-colors"
                  >
                    Save All Website Settings
                  </button>
                </form>

                {/* Manage Wedding Stories */}
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#D8C8BC] space-y-6">
                  <h2 className="font-serif text-3xl">Manage Wedding Stories</h2>
                  <form onSubmit={handleAddStory} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <input
                      required
                      value={newStory.coupleNames}
                      onChange={(e) => setNewStory({ ...newStory, coupleNames: e.target.value })}
                      placeholder="Couple Names (e.g., Dev & Isha)"
                      className="px-3.5 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm"
                    />
                    <input
                      required
                      value={newStory.weddingDate}
                      onChange={(e) => setNewStory({ ...newStory, weddingDate: e.target.value })}
                      placeholder="Wedding Date"
                      className="px-3.5 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm"
                    />
                    <input
                      required
                      value={newStory.location}
                      onChange={(e) => setNewStory({ ...newStory, location: e.target.value })}
                      placeholder="Location"
                      className="px-3.5 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm"
                    />
                    <input
                      value={newStory.coverImage}
                      onChange={(e) => setNewStory({ ...newStory, coverImage: e.target.value })}
                      placeholder="Cover Image URL"
                      className="px-3.5 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm"
                    />
                    <input
                      required
                      value={newStory.shortSummary}
                      onChange={(e) => setNewStory({ ...newStory, shortSummary: e.target.value })}
                      placeholder="Short Summary"
                      className="md:col-span-2 px-3.5 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm"
                    />
                    <textarea
                      required
                      rows={2}
                      value={newStory.description}
                      onChange={(e) => setNewStory({ ...newStory, description: e.target.value })}
                      placeholder="Full Wedding Story Description"
                      className="md:col-span-3 px-3.5 py-2.5 rounded-xl bg-[#F8F5F0] border border-[#D8C8BC] text-sm"
                    />
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-full bg-[#B89B72] text-white text-xs uppercase tracking-wider font-semibold justify-self-start"
                    >
                      Publish Wedding Story
                    </button>
                  </form>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                    {stories.map((st) => (
                      <div key={st._id} className="p-4 rounded-2xl bg-[#F8F5F0] border border-[#D8C8BC] flex justify-between items-center">
                        <div>
                          <p className="font-serif text-xl">{st.coupleNames}</p>
                          <p className="text-xs text-[#6E6259]">{st.location}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteStory(st._id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
