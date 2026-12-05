import { motion } from 'framer-motion';
import {
  Aperture,
  ArrowDown,
  Camera,
  Check,
  Compass,
  Download,
  Eye,
  Film,
  HeartHandshake,
  Instagram,
  MapPin,
  MessageCircle,
  Play,
  Search,
  Share2,
  Sliders,
  Sparkles,
  Target,
  Users
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { BookingSection } from '../components/BookingSection';
import { ContactSection } from '../components/ContactSection';
import { FloatingActions } from '../components/FloatingActions';
import { Footer } from '../components/Footer';
import { GalleryModal } from '../components/GalleryModal';
import { Navbar } from '../components/Navbar';
import { ReviewSection } from '../components/ReviewSection';
import { SectionHeading } from '../components/SectionHeading';
import { ServiceModal } from '../components/ServiceModal';
import { StoryModal } from '../components/StoryModal';
import { TermsSection } from '../components/TermsSection';
import { useSite } from '../context/SiteContext';
import { apiRequest, buildWhatsAppLink } from '../lib/api';
import { PhotographyService, WeddingStory } from '../types';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Users,
  Film,
  Camera,
  Sparkles,
  Compass,
  Sliders,
  Aperture,
  HeartHandshake
};

export function HomePage() {
  const { data, loading, error, refreshData, notify, setSelectedPackageForBooking } = useSite();

  // Portfolio state
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [mediaFilter, setMediaFilter] = useState<'all' | 'photo' | 'video'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Modals & toggles
  const [activeStory, setActiveStory] = useState<WeddingStory | null>(null);
  const [activeService, setActiveService] = useState<PhotographyService | null>(null);
  const [showComparison, setShowComparison] = useState(false);

  const settings = data?.settings;
  const categories = data?.categories || [];
  const photos = data?.photos || [];
  const stories = data?.stories || [];
  const services = data?.services || [];
  const packages = data?.packages || [];

  const filteredMedia = useMemo(() => {
    return photos.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (mediaFilter !== 'all' && item.mediaType !== mediaFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [photos, selectedCategory, mediaFilter, searchQuery]);

  const comparisonFeatures = useMemo(() => {
    const set = new Set<string>();
    packages.forEach((p) => p.features.forEach((f) => set.add(f)));
    return Array.from(set);
  }, [packages]);

  const scrollToBookingWithPackage = (pkgName: string) => {
    setSelectedPackageForBooking(pkgName);
    document.querySelector('#booking')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleQuickShare = async (id: string, title: string) => {
    const shareUrl = `${window.location.origin}/#portfolio`;
    try {
      await apiRequest(`/api/public/gallery/${id}/share`, { method: 'POST' });
    } catch {
      // Non-blocking
    }
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${title} — WIDELENSBY AMOL`,
          url: shareUrl
        });
        return;
      } catch {
        // Fallback
      }
    }
    await navigator.clipboard.writeText(`${title} — ${shareUrl}`);
    notify('Gallery link copied for sharing!', 'success');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F5F0] p-6 sm:p-12 space-y-8 animate-pulse">
        <div className="h-14 bg-[#D8C8BC]/40 rounded-full max-w-6xl mx-auto" />
        <div className="h-[72vh] bg-[#D8C8BC]/35 rounded-3xl max-w-7xl mx-auto" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-7xl mx-auto">
          <div className="h-64 bg-[#D8C8BC]/30 rounded-2xl" />
          <div className="h-64 bg-[#D8C8BC]/30 rounded-2xl" />
          <div className="h-64 bg-[#D8C8BC]/30 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !settings) {
    return (
      <div className="min-h-screen bg-[#F8F5F0] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <h1 className="font-serif text-4xl text-[#171514]">WIDELENSBY AMOL</h1>
        <p className="text-sm text-[#6E6259] max-w-md">
          {error || 'Unable to connect to the studio backend right now. Please verify the API server is running.'}
        </p>
        <button
          type="button"
          onClick={refreshData}
          className="px-6 py-3 rounded-full bg-[#171514] text-white text-xs uppercase tracking-widest"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const whatsappNumber = settings.contact?.whatsappNumber || '919284172916';

  return (
    <div className="min-h-screen bg-[#F8F5F0] text-[#171514]">
      <Navbar />

      {/* 1. HERO SECTION */}
      <section
        id="home"
        className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#171514]"
      >
        <motion.img
          initial={{ scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
          src={settings.hero.backgroundImage || '/images/hero-wedding.jpg'}
          alt="WIDELENSBY AMOL Luxury Wedding Photography"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#171514]/70 via-[#171514]/50 to-[#171514]/85" />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center text-[#F8F5F0] pt-20">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="text-[11px] sm:text-xs uppercase tracking-[0.35em] text-[#B89B72] font-semibold"
          >
            {settings.hero.subtitle}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.3 }}
            className="mt-5 font-serif text-5xl sm:text-7xl lg:text-8xl font-medium tracking-[0.08em] leading-[1.03]"
          >
            {settings.hero.title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45 }}
            className="mt-6 font-serif italic text-2xl sm:text-3xl text-[#D8C8BC]"
          >
            “{settings.hero.tagline}”
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <a
              href="#portfolio"
              className="w-full sm:w-auto px-8 py-4 rounded-full border border-[#F8F5F0]/50 text-white text-xs uppercase tracking-[0.2em] font-semibold hover:bg-white hover:text-[#171514] transition-all"
            >
              Explore Portfolio
            </a>
            <a
              href="#booking"
              className="w-full sm:w-auto px-8 py-4 rounded-full bg-[#B89B72] text-white text-xs uppercase tracking-[0.2em] font-semibold hover:bg-white hover:text-[#171514] transition-all shadow-gold"
            >
              Book Your Date
            </a>
          </motion.div>
        </div>

        {/* Scroll Down Cue */}
        <motion.a
          href="#about"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          aria-label="Scroll to About Us"
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 text-[#D8C8BC] hover:text-[#B89B72] transition-colors"
        >
          <span className="text-[10px] uppercase tracking-[0.28em]">Scroll</span>
          <ArrowDown className="w-4 h-4" />
        </motion.a>
      </section>

      {/* 2. ABOUT US + ANIMATED STATS */}
      <section id="about" className="py-24 bg-[#F8F5F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">
            {/* Editorial Overlapping Visuals */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.8 }}
              className="lg:col-span-6 relative"
            >
              <div className="relative z-10 rounded-3xl overflow-hidden shadow-luxury border border-[#D8C8BC]/60 aspect-[4/5] max-w-md mx-auto lg:mx-0">
                <img
                  src={settings.about.imagePrimary || '/images/candid-bride.jpg'}
                  alt="WIDELENSBY AMOL Editorial Bridal Portrait"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="hidden sm:block absolute -bottom-8 right-2 lg:right-4 z-20 w-56 md:w-64 rounded-2xl overflow-hidden shadow-luxury border-4 border-[#F8F5F0] aspect-[3/4]">
                <img
                  src={settings.about.imageSecondary || '/images/prewedding-sunset.jpg'}
                  alt="Couple Pre-Wedding Moment"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            </motion.div>

            {/* Story & Approach */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.8 }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="inline-flex items-center gap-3 text-[11px] uppercase tracking-[0.28em] text-[#B89B72] font-semibold">
                <span className="w-6 h-[1px] bg-[#B89B72]" />
                <span>About WIDELENSBY AMOL</span>
              </div>

              <h2 className="font-serif text-4xl sm:text-5xl font-medium leading-[1.12] text-[#171514]">
                {settings.about.heading}
              </h2>

              <p className="text-base sm:text-lg text-[#2A2522] font-medium leading-relaxed">
                {settings.about.leadText}
              </p>

              <div className="space-y-4 text-sm sm:text-base text-[#574E47] leading-relaxed">
                {settings.about.storyParagraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <div className="p-5 rounded-2xl bg-[#EFE9E0] border-l-2 border-[#B89B72]">
                <p className="text-xs uppercase tracking-[0.2em] text-[#B89B72] font-semibold mb-1">
                  Our Creative Collective
                </p>
                <p className="text-sm text-[#2A2522] leading-relaxed">{settings.about.teamIntro}</p>
              </div>
            </motion.div>
          </div>

          {/* Configurable Animated Counters */}
          <div className="mt-20 grid grid-cols-2 lg:grid-cols-4 gap-5">
            <AnimatedCounter
              value={settings.about.stats.yearsExperience}
              label="Years of Experience"
            />
            <AnimatedCounter
              value={settings.about.stats.weddingsCaptured}
              label="Weddings Captured"
            />
            <AnimatedCounter
              value={settings.about.stats.preWeddingShoots}
              label="Pre-Wedding Shoots"
            />
            <AnimatedCounter
              value={settings.about.stats.happyClients}
              label="Happy Clients"
            />
          </div>
        </div>
      </section>

      {/* 3. VISION & MISSION */}
      <section className="py-24 bg-[#171514] text-[#F8F5F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <SectionHeading
            eyebrow="Our Philosophy"
            title="Purpose Behind Every Frame"
            light
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Vision Card */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              className="group relative rounded-3xl overflow-hidden min-h-[380px] flex items-end p-8 sm:p-10 border border-[#B89B72]/30"
            >
              <img
                src={settings.visionMission.visionImage || '/images/traditional-mandap.jpg'}
                alt="Our Vision"
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#171514] via-[#171514]/70 to-[#171514]/30" />
              <div className="relative z-10 space-y-3">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#B89B72]/20 border border-[#B89B72]/50 text-[#B89B72] text-xs uppercase tracking-[0.2em]">
                  <Eye className="w-3.5 h-3.5" />
                  <span>{settings.visionMission.visionTitle}</span>
                </span>
                <p className="font-serif text-2xl sm:text-3xl leading-snug text-white">
                  “{settings.visionMission.visionText}”
                </p>
              </div>
            </motion.div>

            {/* Mission Card */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ delay: 0.12 }}
              className="group relative rounded-3xl overflow-hidden min-h-[380px] flex items-end p-8 sm:p-10 border border-[#B89B72]/30"
            >
              <img
                src={settings.visionMission.missionImage || '/images/prewedding-sunset.jpg'}
                alt="Our Mission"
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#171514] via-[#171514]/70 to-[#171514]/30" />
              <div className="relative z-10 space-y-3">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#B89B72]/20 border border-[#B89B72]/50 text-[#B89B72] text-xs uppercase tracking-[0.2em]">
                  <Target className="w-3.5 h-3.5" />
                  <span>{settings.visionMission.missionTitle}</span>
                </span>
                <p className="font-serif text-2xl sm:text-3xl leading-snug text-white">
                  “{settings.visionMission.missionText}”
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 4. WHY CHOOSE US */}
      <section className="py-24 bg-[#EFE9E0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="The Studio Difference"
            title="Why Couples Choose Us"
            subtitle="Eight pillars of craftsmanship, calm presence, and artistic dedication across every wedding celebration."
          />

          <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {settings.whyChooseUs.map((item, idx) => {
              const Icon = ICON_MAP[item.icon] || Sparkles;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: idx * 0.05 }}
                  className="group p-7 rounded-3xl bg-[#F8F5F0] border border-[#D8C8BC] hover:border-[#B89B72] hover:-translate-y-1.5 transition-all duration-300 shadow-sm hover:shadow-luxury"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#171514] text-[#B89B72] flex items-center justify-center group-hover:bg-[#B89B72] group-hover:text-white transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="mt-5 font-serif text-2xl text-[#171514]">{item.title}</h3>
                  <p className="mt-2 text-sm text-[#6E6259] leading-relaxed">{item.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. PHOTOGRAPHY PORTFOLIO / GALLERY */}
      <section id="portfolio" className="py-24 bg-[#F8F5F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Curated Portfolio"
            title="Timeless Galleries & Cinema"
            subtitle="Explore intimate rituals, golden-hour pre-weddings, candid laughter, and 4K wedding highlights."
          />

          {/* Search & Media Filter Bar */}
          <div className="mt-12 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#6E6259] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search moments, ceremonies, haldi, candid..."
                className="w-full pl-11 pr-4 py-3 rounded-full bg-white border border-[#D8C8BC] text-sm focus:outline-none focus:border-[#B89B72]"
              />
            </div>

            <div className="inline-flex items-center gap-1.5 p-1 rounded-full bg-white border border-[#D8C8BC] self-start">
              {(['all', 'photo', 'video'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setMediaFilter(type)}
                  className={`px-4 py-1.5 rounded-full text-xs uppercase tracking-wider font-semibold transition-colors ${
                    mediaFilter === type
                      ? 'bg-[#171514] text-white'
                      : 'text-[#6E6259] hover:text-[#171514]'
                  }`}
                >
                  {type === 'all' ? 'All Media' : type === 'photo' ? 'Photos' : 'Videos'}
                </button>
              ))}
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="mt-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
                selectedCategory === 'All'
                  ? 'bg-[#B89B72] text-white shadow-sm'
                  : 'bg-white border border-[#D8C8BC] text-[#574E47] hover:border-[#B89B72]'
              }`}
            >
              All Collections
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                type="button"
                onClick={() => setSelectedCategory(cat.name)}
                className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
                  selectedCategory === cat.name
                    ? 'bg-[#B89B72] text-white shadow-sm'
                    : 'bg-white border border-[#D8C8BC] text-[#574E47] hover:border-[#B89B72]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Responsive Masonry Gallery */}
          {filteredMedia.length === 0 ? (
            <div className="mt-12 p-12 text-center rounded-3xl bg-white border border-[#D8C8BC]">
              <p className="font-serif text-2xl text-[#171514]">No matching moments found</p>
              <p className="text-sm text-[#6E6259] mt-1">
                Try clearing your search or selecting another photography category.
              </p>
            </div>
          ) : (
            <div className="mt-10 masonry-grid">
              {filteredMedia.map((item, idx) => (
                <motion.div
                  key={item._id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  className="masonry-item group relative rounded-2xl overflow-hidden bg-[#171514] border border-[#D8C8BC]/60 shadow-sm cursor-pointer"
                  onClick={() => setLightboxIndex(idx)}
                >
                  <img
                    src={
                      item.mediaType === 'video'
                        ? item.thumbnailUrl || '/images/traditional-mandap.jpg'
                        : item.url
                    }
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-700"
                  />

                  {item.mediaType === 'video' && (
                    <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#171514]/80 text-white text-[11px] uppercase tracking-wider border border-[#B89B72]/60">
                      <Play className="w-3 h-3 fill-[#B89B72] text-[#B89B72]" />
                      <span>Film</span>
                    </div>
                  )}

                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#171514]/90 via-[#171514]/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5 text-white">
                    <span className="text-[10px] uppercase tracking-[0.24em] text-[#B89B72]">
                      {item.category}
                    </span>
                    <div className="flex items-end justify-between gap-3 mt-1">
                      <div>
                        <h3 className="font-serif text-xl leading-snug">{item.title}</h3>
                        {item.description && (
                          <p className="text-xs text-[#D8C8BC] line-clamp-2 mt-0.5">
                            {item.description}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        aria-label={`Share ${item.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleQuickShare(item._id, item.title);
                        }}
                        className="p-2 rounded-full bg-white/15 hover:bg-[#B89B72] transition-colors shrink-0"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. WEDDING STORIES */}
      <section id="stories" className="py-24 bg-[#EFE9E0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Featured Chronicles"
            title="Real Wedding Stories"
            subtitle="Step inside complete celebrations—from intimate morning rituals to twilight vows and highlight films."
          />

          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-8">
            {stories.map((story, idx) => (
              <motion.article
                key={story._id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.08 }}
                className="group bg-[#F8F5F0] rounded-3xl overflow-hidden border border-[#D8C8BC] shadow-sm hover:shadow-luxury transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-72 overflow-hidden">
                    <img
                      src={story.coverImage}
                      alt={story.coupleNames}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#171514]/80 text-[#F8F5F0] text-[10px] uppercase tracking-[0.2em]">
                      {story.category}
                    </span>
                  </div>
                  <div className="p-7 space-y-3">
                    <div className="flex items-center gap-2 text-xs text-[#B89B72] font-medium">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{story.location}</span>
                      <span>•</span>
                      <span>{story.weddingDate}</span>
                    </div>
                    <h3 className="font-serif text-3xl text-[#171514]">{story.coupleNames}</h3>
                    <p className="text-sm text-[#574E47] leading-relaxed">{story.shortSummary}</p>
                  </div>
                </div>
                <div className="px-7 pb-7">
                  <button
                    type="button"
                    onClick={() => setActiveStory(story)}
                    className="w-full py-3 rounded-full border border-[#171514] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#171514] hover:text-white transition-colors"
                  >
                    View Full Story
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. PHOTOGRAPHY SERVICES */}
      <section id="services" className="py-24 bg-[#F8F5F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="What We Craft"
            title="Photography & Cinema Services"
            subtitle="Tailored offerings covering every celebration, from intimate pre-wedding portraits to grand multi-day weddings and handcrafted albums."
          />

          <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {services.map((service, idx) => (
              <motion.div
                key={service._id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ delay: (idx % 5) * 0.05 }}
                className="group bg-white rounded-3xl overflow-hidden border border-[#D8C8BC]/80 shadow-sm hover:border-[#B89B72] hover:shadow-luxury transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={service.image}
                      alt={service.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                  <div className="p-5 space-y-2">
                    <h3 className="font-serif text-xl font-semibold text-[#171514]">
                      {service.title}
                    </h3>
                    <p className="text-xs text-[#6E6259] leading-relaxed">
                      {service.shortDescription}
                    </p>
                  </div>
                </div>

                <div className="p-5 pt-0 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveService(service)}
                    className="flex-1 py-2 rounded-full border border-[#D8C8BC] text-[11px] uppercase tracking-wider font-semibold hover:border-[#171514] transition-colors"
                  >
                    Details
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToBookingWithPackage(service.title)}
                    className="flex-1 py-2 rounded-full bg-[#171514] text-white text-[11px] uppercase tracking-wider font-semibold hover:bg-[#B89B72] transition-colors"
                  >
                    Enquiry
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. PACKAGES & PRICING */}
      <section id="packages" className="py-24 bg-[#EFE9E0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Wedding Collections"
            title="Curated Photography Packages"
            subtitle="Transparent, comprehensive wedding collections inspired by our studio brochure—crafted to preserve every ritual without compromise."
          />

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setShowComparison((prev) => !prev)}
              className="px-5 py-2.5 rounded-full bg-white border border-[#D8C8BC] text-xs uppercase tracking-wider font-semibold hover:border-[#171514] transition-colors"
            >
              {showComparison ? 'Hide Package Comparison' : 'Compare Packages Side-by-Side'}
            </button>
            <a
              href="/api/public/brochure.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#171514] text-white text-xs uppercase tracking-wider font-semibold hover:bg-[#B89B72] transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Brochure (PDF)</span>
            </a>
          </div>

          {/* Pricing Cards */}
          <div className="mt-14 grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
            {packages.map((pkg, idx) => {
              const waPackageUrl = buildWhatsAppLink(
                whatsappNumber,
                `Hello WIDELENSBY AMOL! I am interested in the ${pkg.name} (${pkg.priceFormatted}). Please share availability for my wedding dates.`
              );
              return (
                <motion.div
                  key={pkg._id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: idx * 0.1 }}
                  className={`relative rounded-3xl p-8 sm:p-9 flex flex-col justify-between transition-all ${
                    pkg.isPopular
                      ? 'bg-[#171514] text-[#F8F5F0] border-2 border-[#B89B72] shadow-luxury lg:-translate-y-3'
                      : 'bg-[#F8F5F0] text-[#171514] border border-[#D8C8BC] shadow-sm'
                  }`}
                >
                  {pkg.isPopular && (
                    <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-5 py-1 rounded-full bg-[#B89B72] text-white text-[10px] uppercase tracking-[0.24em] font-semibold shadow-gold">
                      Most Popular Choice
                    </span>
                  )}

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] uppercase tracking-[0.22em] text-[#B89B72] font-semibold">
                        {pkg.badge || 'Wedding Collection'}
                      </span>
                    </div>
                    <h3 className="font-serif text-3xl sm:text-4xl mt-2">{pkg.name}</h3>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="font-serif text-4xl sm:text-5xl font-semibold text-[#B89B72]">
                        {pkg.priceFormatted}
                      </span>
                    </div>
                    <p
                      className={`mt-2 text-xs leading-relaxed ${
                        pkg.isPopular ? 'text-[#D8C8BC]' : 'text-[#6E6259]'
                      }`}
                    >
                      {pkg.description || pkg.tagline}
                    </p>

                    <div
                      className={`my-6 h-[1px] ${
                        pkg.isPopular ? 'bg-white/15' : 'bg-[#D8C8BC]'
                      }`}
                    />

                    <ul className="space-y-2.5 text-sm">
                      {pkg.features.map((feature, fIdx) => (
                        <li key={fIdx} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-[#B89B72] shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 space-y-2.5">
                    <button
                      type="button"
                      onClick={() => scrollToBookingWithPackage(pkg.name)}
                      className={`w-full py-3.5 rounded-full text-xs uppercase tracking-[0.18em] font-semibold transition-colors ${
                        pkg.isPopular
                          ? 'bg-[#B89B72] text-white hover:bg-white hover:text-[#171514]'
                          : 'bg-[#171514] text-white hover:bg-[#B89B72]'
                      }`}
                    >
                      Select Package
                    </button>
                    <a
                      href={waPackageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-full py-3 rounded-full text-xs uppercase tracking-[0.16em] font-semibold inline-flex items-center justify-center gap-2 border transition-colors ${
                        pkg.isPopular
                          ? 'border-white/25 text-white hover:bg-[#25D366] hover:border-[#25D366]'
                          : 'border-[#D8C8BC] text-[#171514] hover:bg-[#25D366] hover:text-white hover:border-[#25D366]'
                      }`}
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Enquire on WhatsApp</span>
                    </a>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Package Comparison Table */}
          {showComparison && packages.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-12 bg-white rounded-3xl border border-[#D8C8BC] overflow-hidden shadow-sm"
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#171514] text-[#F8F5F0]">
                      <th className="p-4 text-xs uppercase tracking-widest">Deliverable / Feature</th>
                      {packages.map((p) => (
                        <th key={p._id} className="p-4 text-center font-serif text-xl">
                          {p.name}
                          <span className="block font-sans text-xs text-[#B89B72] font-normal">
                            {p.priceFormatted}
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE9E0] text-sm">
                    {comparisonFeatures.map((feat) => (
                      <tr key={feat} className="hover:bg-[#F8F5F0]/60">
                        <td className="p-4 font-medium text-[#171514]">{feat}</td>
                        {packages.map((p) => {
                          const included = p.features.includes(feat);
                          return (
                            <td key={p._id} className="p-4 text-center">
                              {included ? (
                                <Check className="w-5 h-5 text-[#B89B72] mx-auto" />
                              ) : (
                                <span className="text-[#D8C8BC]">—</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* Custom Package CTA */}
          <div className="mt-12 p-8 rounded-3xl bg-white border border-[#D8C8BC] flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-[#B89B72] font-semibold">
                Bespoke Multi-Day &amp; Destination Weddings
              </p>
              <h3 className="font-serif text-3xl text-[#171514] mt-1">
                Need a Custom Photography Package?
              </h3>
              <p className="text-sm text-[#6E6259] mt-1">
                Combine pre-wedding shoots, extra cameras, same-day edits, or additional days into a tailored quote.
              </p>
            </div>
            <button
              type="button"
              onClick={() => scrollToBookingWithPackage('Custom Package')}
              className="px-7 py-3.5 rounded-full bg-[#B89B72] text-white text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#171514] transition-colors shrink-0"
            >
              Request Custom Package
            </button>
          </div>
        </div>
      </section>

      {/* 9. BOOKING SYSTEM */}
      <BookingSection />

      {/* 10. CUSTOMER FEEDBACK & REVIEWS */}
      <ReviewSection />

      {/* 11. INSTAGRAM INTEGRATION */}
      <section className="py-24 bg-[#171514] text-[#F8F5F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <a
                href={settings.contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[#B89B72] hover:text-white transition-colors"
              >
                <Instagram className="w-4 h-4" />
                <span>{settings.contact.instagramHandle}</span>
              </a>
              <h2 className="font-serif text-4xl sm:text-5xl mt-2">
                Follow Our Journey on Instagram.
              </h2>
            </div>

            <a
              href={settings.contact.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#B89B72] text-white text-xs uppercase tracking-[0.18em] font-semibold hover:bg-white hover:text-[#171514] transition-colors self-start"
            >
              <Instagram className="w-4 h-4" />
              <span>Follow Us</span>
            </a>
          </div>

          <div className="mt-12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {settings.instagramFeed.map((post, idx) => (
              <a
                key={idx}
                href={post.postUrl || settings.contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-square rounded-2xl overflow-hidden border border-white/10"
              >
                <img
                  src={post.imageUrl}
                  alt={post.caption || 'Instagram showcase'}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-[#171514]/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-3 text-center">
                  <Instagram className="w-5 h-5 text-[#B89B72] mb-2" />
                  <p className="text-[11px] text-white line-clamp-3">{post.caption}</p>
                </div>
              </a>
            ))}
          </div>

          <div className="mt-10 text-center">
            <a
              href={settings.contact.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full border border-[#B89B72]/60 text-xs uppercase tracking-[0.2em] text-[#F8F5F0] hover:bg-[#B89B72] hover:border-[#B89B72] transition-colors"
            >
              <span>See More on Instagram</span>
            </a>
          </div>
        </div>
      </section>

      {/* 12. TERMS & CONDITIONS */}
      <TermsSection />

      {/* 13. CONTACT US */}
      <ContactSection />

      <Footer />
      <FloatingActions />

      {/* Interactive Lightbox, Story Reader, and Service Modals */}
      <GalleryModal
        items={filteredMedia}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={(idx) => setLightboxIndex(idx)}
      />
      <StoryModal
        story={activeStory}
        onClose={() => setActiveStory(null)}
        onBookSimilar={() => scrollToBookingWithPackage('Gold Package')}
      />
      <ServiceModal
        service={activeService}
        onClose={() => setActiveService(null)}
        onEnquire={(title) => scrollToBookingWithPackage(title)}
      />
    </div>
  );
}
