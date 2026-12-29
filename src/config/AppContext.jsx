import React, { createContext, useCallback, useContext, useRef, useState, useEffect } from 'react';
import { agentConfig } from './agentConfig';
import { getImageBinary, saveImageBinary, deleteImageBinary } from './mediaStorage';
import { supabase } from '../lib/supabaseClient';
import { defaultServices, withGuides } from './serviceLines';

// Asynchronous helper to map media blobs to local object URLs on startup
const resolveMedia = async (mediaItems) => {
  return Promise.all((mediaItems || []).map(async (item) => {
    if (item.file_url && (
      item.file_url.startsWith('data:') || 
      item.file_url.startsWith('http') || 
      item.file_url.startsWith('/src/') || 
      item.file_url.startsWith('/assets/') ||
      item.file_url.startsWith('blob:')
    )) {
      return item;
    }
    try {
      const blob = await getImageBinary(item.id);
      if (blob) {
        const url = URL.createObjectURL(blob);
        return { ...item, file_url: url };
      }
    } catch (err) {
      console.error("IndexedDB error loading", item.id, err);
    }
    return item;
  }));
};

export const AppContext = createContext(null);

// Runs a database write and throws if it did not take effect. An update or delete
// blocked by the access rules reports no error, it just matches no rows, so those
// are asked to return the changed row and "none" counts as a failure.
const mustSave = async (query, expectRow = false) => {
  const { data, error } = await query;
  if (error) {
    throw new Error(error.code === '42501' ? 'You do not have permission. Please sign in again.' : error.message);
  }
  if (expectRow && !data?.length) {
    throw new Error('Nothing was changed. Your login may have expired, please sign in again.');
  }
};

// Saves a public enquiry. Resolves only once the database confirms it.
const insertEnquiry = async (table, row) => {
  if (!supabase) throw new Error('The database is not connected.');
  const { error } = await supabase.from(table).insert([row]).abortSignal(AbortSignal.timeout(20000));
  // 23505: this same enquiry was already saved by an earlier attempt whose reply was lost
  if (error && error.code !== '23505') throw new Error(error.message);
};

// Keeps the browser's backup copy of public content. The database is the real record, so a
// full or blocked browser store must not make a successful save look like a failure.
const saveBrowserCopy = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`Could not keep a browser copy of ${key}:`, err);
  }
};

// Older versions kept admin passwords and copies of enquiries in the browser
const clearOldPrivateData = () => {
  ['admin_email', 'admin_password', 'admin_passcode', 'admin_jwt_token', 'admin_session_active',
    'rrfs_quotes', 'rrfs_contact_submissions'].forEach(key => localStorage.removeItem(key));
};

const hexToRgb = (hex) => {
  if (!hex) return null;
  const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
  const fullHex = hex.replace(shorthandRegex, (m, r, g, b) => r + r + g + g + b + b);
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(fullHex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
};

const applyThemeColors = (settings) => {
  if (!settings) return;
  
  if (settings.primaryColor) {
    document.documentElement.style.setProperty('--primary-gold', settings.primaryColor);
    document.documentElement.style.setProperty('--primary', settings.primaryColor);
    document.documentElement.style.setProperty('--ring', settings.primaryColor);
    
    const rgb = hexToRgb(settings.primaryColor);
    if (rgb) {
      document.documentElement.style.setProperty('--primary-gold-rgb', `${rgb.r}, ${rgb.g}, ${rgb.b}`);
      document.documentElement.style.setProperty('--gold-glow', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.2)`);
    }
  }
  
  if (settings.secondaryColor) {
    document.documentElement.style.setProperty('--bg-primary', settings.secondaryColor);
    document.documentElement.style.setProperty('--background', settings.secondaryColor);
    document.documentElement.style.setProperty('--admin-bg', settings.secondaryColor);
    
    const rgb = hexToRgb(settings.secondaryColor);
    if (rgb) {
      const cardR = Math.min(255, Math.round(rgb.r + 10));
      const cardG = Math.min(255, Math.round(rgb.g + 16));
      const cardB = Math.min(255, Math.round(rgb.b + 30));
      const cardColor = `rgb(${cardR}, ${cardG}, ${cardB})`;
      
      document.documentElement.style.setProperty('--bg-secondary', cardColor);
      document.documentElement.style.setProperty('--card', cardColor);
      document.documentElement.style.setProperty('--popover', cardColor);
    }
  }
};

export const useConfig = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useConfig must be used within an AppProvider');
  }
  return context;
};

const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
  });
};

const mapDbToProperty = (p) => ({
  id: p.id,
  title: p.title,
  category: p.category,
  location: p.location,
  type: p.type,
  benefits: p.benefits,
  price: p.price,
  image: p.image,
  priceCardImage: p.price_card_image,
  mapImage: p.map_image,
  developer: p.developer,
  approvals: p.approvals || [],
  gift: p.gift || '',
  highlights: p.highlights || [],
  investmentBenefits: p.investment_benefits || [],
  locationAdvantages: p.location_advantages || [],
  trustBadges: p.trust_badges || [],
  status: p.status || 'Available',
  featured: p.featured || false,
  hidden: p.hidden || false,
  sort_order: p.sort_order || 0
});

const mapPropertyToDb = (p) => ({
  id: p.id,
  title: p.title,
  category: p.category,
  location: p.location,
  type: p.type,
  benefits: p.benefits,
  price: p.price,
  image: p.image,
  price_card_image: p.priceCardImage || '',
  map_image: p.mapImage || '',
  developer: p.developer,
  approvals: p.approvals || [],
  gift: p.gift || '',
  highlights: p.highlights || [],
  investment_benefits: p.investmentBenefits || [],
  location_advantages: p.locationAdvantages || [],
  trust_badges: p.trustBadges || [],
  status: p.status || 'Available',
  featured: p.featured || false,
  hidden: p.hidden || false,
  sort_order: p.sort_order || 0
});

// Where a banner's buttons go when no link was ever saved for it
const defaultBannerLinks = {
  banner_1: { primaryButtonLink: '#quote', secondaryButtonLink: '#plans' },
  banner_2: { primaryButtonLink: '#real-estate', secondaryButtonLink: '#contact' }
};

// Button links and the mobile image have no columns in the banners table, so they are
// kept in one settings row (banner_extras), keyed by banner id.
const mapDbToBanner = (b, extras) => ({
  primaryButtonLink: '#contact',
  secondaryButtonLink: '#plans',
  mobileImage: '',
  ...defaultBannerLinks[b.id],
  ...extras?.[b.id],
  id: b.id,
  badge: b.badge,
  title: b.title,
  description: b.description,
  primaryButtonText: b.primary_button_text,
  secondaryButtonText: b.secondary_button_text,
  familiesCount: b.families_count,
  backgroundImage: b.background_image,
  hidden: b.hidden,
  sort_order: b.sort_order
});

const mapBannerToDb = (b) => ({
  id: b.id,
  badge: b.badge,
  title: b.title,
  description: b.description,
  primary_button_text: b.primaryButtonText || '',
  secondary_button_text: b.secondaryButtonText || '',
  families_count: b.familiesCount ?? '1,200+',
  background_image: b.backgroundImage || '',
  hidden: b.hidden || false,
  sort_order: b.sort_order || 0
});

const mapDbToPartner = (p) => ({
  id: p.id,
  name: p.name,
  category: p.category,
  logo: p.logo,
  description: p.description,
  buttonText: p.button_text,
  buttonLink: p.button_link,
  hidden: p.hidden,
  sort_order: p.sort_order
});

const mapPartnerToDb = (p) => ({
  id: p.id,
  name: p.name,
  category: p.category,
  logo: p.logo,
  description: p.description,
  button_text: p.buttonText || '',
  button_link: p.buttonLink || '',
  hidden: p.hidden || false,
  sort_order: p.sort_order || 0
});

// Every plan column except the picture. Uploaded pictures are stored inside the plan itself and
// add up to more than a megabyte, so visitors get them one by one as they scroll.
const PLAN_COLUMNS = 'id,title,provider,category,tagline,icon,description,logo,benefits,eligibility,hidden,sort_order,created_at,updated_at';

// Loads the public website content. Enquiries are loaded separately, for admins only.
// Also used by the build to write the page files.
export const fetchContent = async (db, { planImages = true } = {}) => {
  const [
    plansRes,
    realEstateRes,
    testimonialsRes,
    partnersRes,
    bannersRes,
    benefitsRes,
    mediaRes,
    settingsRes
  ] = await Promise.all([
    db.from('plans').select(planImages ? '*' : PLAN_COLUMNS).order('sort_order', { ascending: true }),
    db.from('real_estate').select('*').order('sort_order', { ascending: true }),
    db.from('testimonials').select('*').order('sort_order', { ascending: true }),
    db.from('partners').select('*').order('sort_order', { ascending: true }),
    db.from('banners').select('*').order('sort_order', { ascending: true }),
    db.from('benefits').select('*').order('sort_order', { ascending: true }),
    db.from('media').select('*').order('uploaded_at', { ascending: false }),
    db.from('settings').select('*')
  ]);

  // If core tables don't exist (returns a Postgres relation error), throw to trigger local storage backup fallback
  if (plansRes.error || realEstateRes.error || testimonialsRes.error) {
    console.warn("Supabase tables not found. Please run the supabase_schema.sql script in your Supabase console.");
    throw new Error("Supabase tables not found. Falling back to local offline storage.");
  }

  const plansDb = plansRes.data;
  const realEstateDb = realEstateRes.data;
  const testimonialsDb = testimonialsRes.data;
  const partnersDb = partnersRes.data;
  const bannersDb = bannersRes.data;
  const benefitsDb = benefitsRes.data;
  const mediaDb = mediaRes.data;
  const settingsDb = settingsRes.data;

  // Transform settings rows into single settings object
  const settingsMap = {};
  (settingsDb || []).forEach(row => {
    settingsMap[row.key] = row.value;
  });

  const about = settingsMap['about_settings'] || {};
  const contact = settingsMap['contact_settings'] || {};
  const sliderSettings = settingsMap['slider_settings'] || {};
  const branding = settingsMap['site_settings'] || {};
  const gallery = settingsMap['gallery_settings'] || [];
  const hero = settingsMap['hero'] || {};

  // Construct agentConfig state using DB data
  return {
    name: about.name || agentConfig.name,
    title: about.title || agentConfig.title,
    education: about.education || agentConfig.education,
    licBadge: about.licBadge || agentConfig.licBadge,
    experience: about.experience || agentConfig.experience,
    familiesSecured: about.familiesSecured || agentConfig.familiesSecured,
    claimsSettled: about.claimsSettled || agentConfig.claimsSettled,
    aboutText: about.aboutText || agentConfig.aboutText,
    photoUrl: about.photoUrl || agentConfig.photoUrl,
    photos: about.photos || agentConfig.photos || [],
    contact: {
      phone: contact.phone || agentConfig.contact.phone,
      phoneSecondary: contact.phoneSecondary || agentConfig.contact.phoneSecondary,
      email: contact.email || agentConfig.contact.email,
      address: contact.address || agentConfig.contact.address,
      whatsapp: contact.whatsapp || agentConfig.contact.whatsapp,
      whatsappSecondary: contact.whatsappSecondary || agentConfig.contact.whatsappSecondary,
      workingHours: contact.workingHours || agentConfig.contact.workingHours,
      social: contact.social || agentConfig.contact.social
    },
    plans: (plansDb || []).map(p => ({ ...p })),
    partners: (partnersDb || []).map(mapDbToPartner),
    realEstate: (realEstateDb || []).map(mapDbToProperty),
    testimonials: (testimonialsDb || []).map(t => ({ ...t })),
    media: (mediaDb || []).map(m => ({ ...m })),
    banners: (bannersDb || []).map(b => mapDbToBanner(b, settingsMap['banner_extras'])),
    benefits: (benefitsDb || []).map(b => ({ ...b })),
    gallery: gallery,
    services: withGuides(settingsMap['service_lines'] || defaultServices),
    settings: branding,
    sliderSettings: sliderSettings,
    hero: hero
  };
};

export const AppProvider = ({ children }) => {
  const [config, setConfig] = useState(null);
  const [quotes, setQuotes] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [enquiriesError, setEnquiriesError] = useState('');
  const [loading, setLoading] = useState(true);
  const [hasAllPlanImages, setHasAllPlanImages] = useState(true);

  // Helper to save configuration locally
  const saveConfig = (newConfig) => {
    setConfig(newConfig);
    const configToSave = { ...newConfig };
    if (configToSave.media) {
      configToSave.media = configToSave.media.map(m => {
        if (m.id && m.id.startsWith('custom_media_')) {
          return { ...m, file_url: "" };
        }
        return m;
      });
    }
    saveBrowserCopy('lic_agent_config', configToSave);

    if (newConfig.settings) {
      applyThemeColors(newConfig.settings);
    }
  };

  // Local storage offline initialization backup
  const loadLocalBackup = async () => {
    try {
      const localConfig = localStorage.getItem('lic_agent_config');
      let currentConfig;
      if (localConfig) {
        currentConfig = JSON.parse(localConfig);
        currentConfig.services = withGuides(currentConfig.services || defaultServices);
        // Force sync structure defaults
        currentConfig.plans = agentConfig.plans;
        currentConfig.partners = agentConfig.partners;
        currentConfig.realEstate = agentConfig.realEstate;
        currentConfig.testimonials = agentConfig.testimonials;
        if (!currentConfig.media) {
          currentConfig.media = agentConfig.media || [];
        } else {
          const customMedia = currentConfig.media.filter(m => !m.id.startsWith('media_'));
          currentConfig.media = [...agentConfig.media, ...customMedia];
        }
        if (currentConfig.settings) {
          currentConfig.settings.logoText = "RR INSURANCE &\nFINANCIAL SERVICES";
        }
      } else {
        currentConfig = {
          ...agentConfig,
          services: withGuides(defaultServices),
          hero: {
            badge: "Authorized Advisor: LIC, Tata AIG, Care Health, Star Health",
            title: "SECURE YOUR FUTURE WITH INSURANCE & REAL ESTATE",
            description: "Protect your family, health, assets, and investments with trusted insurance solutions and premium real estate opportunities.",
            primaryButtonText: "GET FREE QUOTE",
            secondaryButtonText: "EXPLORE SERVICES",
            familiesCount: "1,200+",
            backgroundImage: ""
          },
          banners: [
            {
              id: 'banner_1',
              badge: "Authorized Advisor: LIC, Tata AIG, Care Health, Star Health",
              title: "SECURE YOUR FUTURE WITH INSURANCE & REAL ESTATE",
              description: "Protect your family, health, assets, and investments with trusted insurance solutions and premium real estate opportunities.",
              primaryButtonText: "GET FREE QUOTE",
              secondaryButtonText: "EXPLORE SERVICES",
              familiesCount: "1,200+",
              backgroundImage: "",
              hidden: false
            },
            {
              id: 'banner_2',
              badge: "Premium Real Estate Ventures in Hyderabad",
              title: "PREMIUM REAL ESTATE PORTFOLIO",
              description: "Explore luxury villas, commercial spaces, and high-yielding land investments in Hyderabad's prime growth corridors.",
              primaryButtonText: "EXPLORE PORTFOLIO",
              secondaryButtonText: "BOOK CONSULTATION",
              familiesCount: "1,200+",
              backgroundImage: "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&q=80&w=1920",
              hidden: false
            }
          ],
          sliderSettings: {
            autoPlay: true,
            duration: 5000,
            transitionSpeed: 0.8,
            animationType: 'fade',
            infiniteLoop: true,
            showDots: true,
            showArrows: true
          },
          partners: agentConfig.partners,
          benefits: [
            { id: 'b1', icon: 'Shield', title: 'Sovereign Guarantee', description: 'All LIC policies are backed by the sovereign guarantee of the Government of India, ensuring absolute safety.', hidden: false, sort_order: 0 },
            { id: 'b2', icon: 'Award', title: '18+ Years Experience', description: 'Serving clients with trust, helping them navigate complex financial options and securing their assets.', hidden: false, sort_order: 1 },
            { id: 'b3', icon: 'Heart', title: '99.2% Claim Settlement', description: 'Hassle-free claims processing with dedicated support when you and your family need it the most.', hidden: false, sort_order: 2 },
            { id: 'b4', icon: 'TrendingUp', title: 'Wealth Appreciation', description: 'Expert guidance on real estate investments in high-growth corridors of Hyderabad to build passive wealth.', hidden: false, sort_order: 3 },
            { id: 'b5', icon: 'Users', title: '1,200+ Secured Families', description: 'A growing community of satisfied clients who trust us for their life, health, and property needs.', hidden: false, sort_order: 4 },
            { id: 'b6', icon: 'Clock', title: '24/7 Dedicated Support', description: 'Direct assistance via WhatsApp, phone, or email to answer any inquiries or help during emergencies.', hidden: false, sort_order: 5 }
          ],
          gallery: [
            { id: 'g1', url: '/shamsuddin-suit1.jpg', caption: 'Professional Portrait' },
            { id: 'g2', url: '/shamsuddin-suit2.jpg', caption: 'Financial Advisory Session' },
            { id: 'g3', url: '/shamsuddin-office1.jpg', caption: 'Office Consultation Room' },
            { id: 'g4', url: '/shamsuddin-office2.jpg', caption: 'Client Meeting' },
            { id: 'g5', url: '/shamsuddin-event.jpg', caption: 'Award Ceremony' }
          ],
          settings: {
            logoText: "RR INSURANCE &\nFINANCIAL SERVICES",
            logoUrl: "",
            faviconUrl: "",
            primaryColor: "#cfa844",
            secondaryColor: "#050a17",
            seoTitle: "Shamsuddin Ratnani | Authorized LIC Insurance & Real Estate Consultant",
            seoDescription: "Secure your family's future and grow your wealth with Shamsuddin Ratnani, authorized senior LIC insurance advisor.",
            seoKeywords: "LIC Agent, Life Insurance Corporation, Shamsuddin Ratnani, Financial Planner, Term Insurance"
          }
        };
      }

      if (currentConfig.media) {
        currentConfig.media = await resolveMedia(currentConfig.media);
      }

      setConfig(currentConfig);
      applyThemeColors(currentConfig.settings);

    } catch (e) {
      console.error("Local offline storage initialization failed", e);
    }
  };

  // Initialize data from Supabase or localStorage fallback
  useEffect(() => {
    const initData = async () => {
      try {
        if (!supabase) {
          throw new Error("Supabase is not configured.");
        }

        const planImages = window.location.pathname.startsWith('/admin');
        const currentConfig = await fetchContent(supabase, { planImages });
        setHasAllPlanImages(planImages);
        applyThemeColors(currentConfig.settings);
        setConfig(currentConfig);
      } catch (err) {
        console.error("Failed to initialize database configurations, using localStorage backup", err);
        await loadLocalBackup();
      } finally {
        setLoading(false);
      }
    };

    if (supabase) clearOldPrivateData();
    initData();
  }, []);

  const addPlanImages = useCallback((rows) => {
    const images = new Map(rows.map(row => [row.id, row.image]));
    setConfig(current => current && {
      ...current,
      plans: current.plans.map(plan => images.has(plan.id) ? { ...plan, image: images.get(plan.id) } : plan)
    });
  }, []);

  // Cards that come into view together share one request
  const imageQueue = useRef([]);
  const loadPlanImage = useCallback((id) => {
    imageQueue.current.push(id);
    if (imageQueue.current.length > 1) return;
    setTimeout(async () => {
      const ids = imageQueue.current;
      imageQueue.current = [];
      const { data } = await supabase.from('plans').select('id,image').in('id', ids);
      // A picture that could not be loaded shows the insurer's logo instead
      addPlanImages(data || ids.map(planId => ({ id: planId, image: null })));
    }, 60);
  }, [addPlanImages]);

  // The admin panel saves whole plans, so it must have every picture before it opens
  const loadAllPlanImages = useCallback(async () => {
    const { data, error } = await supabase.from('plans').select('id,image');
    if (error) throw new Error(error.message);
    addPlanImages(data);
    setHasAllPlanImages(true);
  }, [addPlanImages]);

  // Real-time local state sync across browser tabs (e.g., website tab & admin tab)
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'lic_agent_config') {
        try {
          const localConfig = localStorage.getItem('lic_agent_config');
          if (localConfig) {
            setConfig(JSON.parse(localConfig));
          }
        } catch (err) {
          console.error("Failed to sync storage configuration change:", err);
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Section Save Functions
  const updateHero = async (hero) => {
    if (supabase) {
      await mustSave(supabase.from('settings').upsert({ key: 'hero', value: hero, updated_at: new Date().toISOString() }));
    }
    saveConfig({ ...config, hero });
  };

  const updateAbout = async (aboutData) => {
    const updatedAbout = {
      name: aboutData.name,
      title: aboutData.title,
      experience: aboutData.experience,
      aboutText: aboutData.aboutText,
      photoUrl: aboutData.photoUrl,
      achievements: aboutData.achievements,
      familiesSecured: aboutData.familiesSecured,
      claimsSettled: aboutData.claimsSettled,
      education: config?.education || agentConfig.education,
      licBadge: config?.licBadge || agentConfig.licBadge,
      photos: config?.photos || agentConfig.photos
    };
    if (supabase) {
      await mustSave(supabase.from('settings').upsert({ key: 'about_settings', value: updatedAbout, updated_at: new Date().toISOString() }));
    }
    saveConfig({
      ...config,
      ...updatedAbout
    });
  };

  const updateContact = async (contact) => {
    const updatedContact = {
      ...config.contact,
      phone: contact.phone,
      phoneSecondary: contact.phoneSecondary,
      email: contact.email,
      address: contact.address,
      whatsapp: contact.whatsapp,
      workingHours: contact.workingHours
    };
    if (supabase) {
      await mustSave(supabase.from('settings').upsert({ key: 'contact_settings', value: updatedContact, updated_at: new Date().toISOString() }));
    }
    saveConfig({
      ...config,
      contact: updatedContact
    });
  };

  const updateSocials = async (social) => {
    const updatedContact = {
      ...config.contact,
      social
    };
    if (supabase) {
      await mustSave(supabase.from('settings').upsert({ key: 'contact_settings', value: updatedContact, updated_at: new Date().toISOString() }));
    }
    saveConfig({
      ...config,
      contact: updatedContact
    });
  };

  const updateSettings = async (settings) => {
    if (supabase) {
      await mustSave(supabase.from('settings').upsert({ key: 'site_settings', value: settings, updated_at: new Date().toISOString() }));
    }
    saveConfig({ ...config, settings });
  };

  // CRUD for Plans
  const addPlan = async (plan) => {
    const id = 'plan_' + Date.now();
    const newPlan = { ...plan, id, sort_order: (config?.plans || []).length };
    if (supabase) {
      await mustSave(supabase.from('plans').insert([newPlan]));
    }
    const plans = [...(config?.plans || []), newPlan];
    saveConfig({ ...config, plans });
  };

  const updatePlan = async (updatedPlan) => {
    if (supabase) {
      await mustSave(supabase.from('plans').update(updatedPlan).eq('id', updatedPlan.id).select('id'), true);
    }
    const plans = (config?.plans || []).map(p => p.id === updatedPlan.id ? updatedPlan : p);
    saveConfig({ ...config, plans });
  };

  const deletePlan = async (id) => {
    if (supabase) {
      await mustSave(supabase.from('plans').delete().eq('id', id).select('id'), true);
    }
    const plans = (config?.plans || []).filter(p => p.id !== id);
    saveConfig({ ...config, plans });
  };

  // CRUD for Benefits
  const addBenefit = async (benefit) => {
    const id = 'b_' + Date.now();
    const newBenefit = { ...benefit, id, sort_order: (config?.benefits || []).length };
    if (supabase) {
      await mustSave(supabase.from('benefits').insert([newBenefit]));
    }
    const benefits = [...(config?.benefits || []), newBenefit];
    saveConfig({ ...config, benefits });
  };

  const updateBenefit = async (updatedBenefit) => {
    if (supabase) {
      await mustSave(supabase.from('benefits').update(updatedBenefit).eq('id', updatedBenefit.id).select('id'), true);
    }
    const benefits = (config?.benefits || []).map(b => b.id === updatedBenefit.id ? updatedBenefit : b);
    saveConfig({ ...config, benefits });
  };

  const deleteBenefit = async (id) => {
    if (supabase) {
      await mustSave(supabase.from('benefits').delete().eq('id', id).select('id'), true);
    }
    const benefits = (config?.benefits || []).filter(b => b.id !== id);
    saveConfig({ ...config, benefits });
  };

  // CRUD for Testimonials
  const addTestimonial = async (testimonial) => {
    const id = 'test_' + Date.now();
    const newTest = {
      id,
      client_name: testimonial.client_name,
      client_location: testimonial.client_location,
      policy_name: testimonial.policy_name,
      review: testimonial.review,
      image_id: testimonial.image_id,
      hidden: testimonial.hidden || false,
      sort_order: (config?.testimonials || []).length,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    if (supabase) {
      await mustSave(supabase.from('testimonials').insert([newTest]));
    }
    const testimonials = [...(config?.testimonials || []), newTest];
    saveConfig({ ...config, testimonials });
  };

  const updateTestimonial = async (updatedTest) => {
    const toUpdate = {
      client_name: updatedTest.client_name,
      client_location: updatedTest.client_location,
      policy_name: updatedTest.policy_name,
      review: updatedTest.review,
      image_id: updatedTest.image_id,
      hidden: updatedTest.hidden || false,
      updated_at: new Date().toISOString()
    };
    if (supabase) {
      await mustSave(supabase.from('testimonials').update(toUpdate).eq('id', updatedTest.id).select('id'), true);
    }
    const testimonials = (config?.testimonials || []).map(t => t.id === updatedTest.id ? { ...t, ...toUpdate } : t);
    saveConfig({ ...config, testimonials });
  };

  const deleteTestimonial = async (id) => {
    if (supabase) {
      await mustSave(supabase.from('testimonials').delete().eq('id', id).select('id'), true);
    }
    const testimonials = (config?.testimonials || []).filter(t => t.id !== id);
    saveConfig({ ...config, testimonials });
  };

  // CRUD for Media Library
  const addMediaItem = async (file) => {
    const id = 'custom_media_' + Date.now();
    const base64Url = await fileToBase64(file);
    
    // Determine image dimensions
    const dimensions = await new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve({ width: img.width, height: img.height });
      img.onerror = () => resolve({ width: 0, height: 0 });
      img.src = base64Url;
    });

    const mediaItem = {
      id,
      file_name: file.name,
      original_name: file.name,
      file_url: base64Url,
      file_size: (file.size / 1024).toFixed(2) + " kB",
      mime_type: file.type,
      width: dimensions.width,
      height: dimensions.height,
      uploaded_at: new Date().toISOString()
    };

    if (supabase) {
      await mustSave(supabase.from('media').insert([mediaItem]));
    }

    const media = [...(config?.media || []), mediaItem];
    saveConfig({ ...config, media });
    return mediaItem;
  };

  const renameMediaItem = async (id, newName) => {
    if (supabase) {
      await mustSave(supabase.from('media').update({ file_name: newName }).eq('id', id).select('id'), true);
    }
    const media = (config?.media || []).map(m => m.id === id ? { ...m, file_name: newName } : m);
    saveConfig({ ...config, media });
  };

  const deleteMediaItem = async (id) => {
    if (supabase) {
      await mustSave(supabase.from('media').delete().eq('id', id).select('id'), true);
    }
    const media = (config?.media || []).filter(m => m.id !== id);
    saveConfig({ ...config, media });
  };

  // CRUD for Real Estate
  const addRealEstate = async (property) => {
    const id = 'prop_' + Date.now();
    const propertyWithId = { ...property, id, sort_order: (config?.realEstate || []).length };
    if (supabase) {
      const dbProperty = mapPropertyToDb(propertyWithId);
      await mustSave(supabase.from('real_estate').insert([dbProperty]));
    }
    const realEstate = [...(config?.realEstate || []), propertyWithId];
    saveConfig({ ...config, realEstate });
  };

  const updateRealEstate = async (updatedProp) => {
    if (supabase) {
      const dbProperty = mapPropertyToDb(updatedProp);
      await mustSave(supabase.from('real_estate').update(dbProperty).eq('id', updatedProp.id).select('id'), true);
    }
    const realEstate = (config?.realEstate || []).map(r => r.id === updatedProp.id ? updatedProp : r);
    saveConfig({ ...config, realEstate });
  };

  const deleteRealEstate = async (id) => {
    if (supabase) {
      await mustSave(supabase.from('real_estate').delete().eq('id', id).select('id'), true);
    }
    const realEstate = (config?.realEstate || []).filter(r => r.id !== id);
    saveConfig({ ...config, realEstate });
  };

  // Gallery Management
  const addGalleryImage = async (image) => {
    const newImg = { ...image, id: 'g_' + Date.now() };
    const gallery = [...(config.gallery || []), newImg];
    if (supabase) {
      await mustSave(supabase.from('settings').upsert({ key: 'gallery_settings', value: gallery, updated_at: new Date().toISOString() }));
    }
    saveConfig({ ...config, gallery });
  };

  const deleteGalleryImage = async (id) => {
    const gallery = (config.gallery || []).filter(g => g.id !== id);
    if (supabase) {
      await mustSave(supabase.from('settings').upsert({ key: 'gallery_settings', value: gallery, updated_at: new Date().toISOString() }));
    }
    saveConfig({ ...config, gallery });
  };

  // Commercial insurance and loan services (saved together as one settings row)
  const saveServices = async (services) => {
    if (supabase) {
      await mustSave(supabase.from('settings').upsert({ key: 'service_lines', value: services, updated_at: new Date().toISOString() }));
    }
    saveConfig({ ...config, services });
  };

  // Saves one banner's links and mobile image, leaving every other banner's as stored
  const saveBannerExtras = async (banner) => {
    const { data, error } = await supabase.from('settings').select('value').eq('key', 'banner_extras').maybeSingle();
    if (error) throw new Error(error.message);
    const value = {
      ...data?.value,
      [banner.id]: {
        primaryButtonLink: banner.primaryButtonLink || '',
        secondaryButtonLink: banner.secondaryButtonLink || '',
        mobileImage: banner.mobileImage || ''
      }
    };
    await mustSave(supabase.from('settings').upsert({ key: 'banner_extras', value, updated_at: new Date().toISOString() }));
  };

  // CRUD for Hero Banners
  const addBanner = async (banner) => {
    const id = 'banner_' + Date.now();
    const bannerWithId = { ...banner, id, sort_order: (config?.banners || []).length };
    if (supabase) {
      const dbBanner = mapBannerToDb(bannerWithId);
      await mustSave(supabase.from('banners').insert([dbBanner]));
      await saveBannerExtras(bannerWithId);
    }
    const banners = [...(config?.banners || []), bannerWithId];
    saveConfig({ ...config, banners });
  };

  const updateBanner = async (changes) => {
    // Keep fields the form does not carry, such as the slide's position
    const updatedBanner = { ...(config?.banners || []).find(b => b.id === changes.id), ...changes };
    if (supabase) {
      const dbBanner = mapBannerToDb(updatedBanner);
      await mustSave(supabase.from('banners').update(dbBanner).eq('id', updatedBanner.id).select('id'), true);
      await saveBannerExtras(updatedBanner);
    }
    const banners = (config?.banners || []).map(b => b.id === updatedBanner.id ? updatedBanner : b);
    saveConfig({ ...config, banners });
  };

  const deleteBanner = async (id) => {
    if (supabase) {
      await mustSave(supabase.from('banners').delete().eq('id', id).select('id'), true);
    }
    const banners = (config?.banners || []).filter(b => b.id !== id);
    saveConfig({ ...config, banners });
  };

  const updateSliderSettings = async (sliderSettings) => {
    if (supabase) {
      await mustSave(supabase.from('settings').upsert({ key: 'slider_settings', value: sliderSettings, updated_at: new Date().toISOString() }));
    }
    saveConfig({ ...config, sliderSettings });
  };

  // CRUD for Insurance Partners
  const addPartner = async (partner) => {
    const id = 'partner_' + Date.now();
    const partnerWithId = { ...partner, id, sort_order: (config?.partners || []).length };
    if (supabase) {
      const dbPartner = mapPartnerToDb(partnerWithId);
      await mustSave(supabase.from('partners').insert([dbPartner]));
    }
    const partners = [...(config?.partners || []), partnerWithId];
    saveConfig({ ...config, partners });
  };

  const updatePartner = async (updatedPartner) => {
    if (supabase) {
      const dbPartner = mapPartnerToDb(updatedPartner);
      await mustSave(supabase.from('partners').update(dbPartner).eq('id', updatedPartner.id).select('id'), true);
    }
    const partners = (config?.partners || []).map(p => p.id === updatedPartner.id ? updatedPartner : p);
    saveConfig({ ...config, partners });
  };

  const deletePartner = async (id) => {
    if (supabase) {
      await mustSave(supabase.from('partners').delete().eq('id', id).select('id'), true);
    }
    const partners = (config?.partners || []).filter(p => p.id !== id);
    saveConfig({ ...config, partners });
  };

  const reorderPartners = async (updatedPartners) => {
    if (supabase) {
      await Promise.all(updatedPartners.map((p, idx) =>
        mustSave(supabase.from('partners').update({ sort_order: idx }).eq('id', p.id).select('id'), true)
      ));
    }
    saveConfig({ ...config, partners: updatedPartners });
  };

  const reorderBanners = async (reordered) => {
    const updatedBanners = reordered.map((b, idx) => ({ ...b, sort_order: idx }));
    if (supabase) {
      await Promise.all(updatedBanners.map((b, idx) =>
        mustSave(supabase.from('banners').update({ sort_order: idx }).eq('id', b.id).select('id'), true)
      ));
    }
    saveConfig({ ...config, banners: updatedBanners });
  };

  const reorderProperties = async (updatedProperties) => {
    if (supabase) {
      await Promise.all(updatedProperties.map((p, idx) =>
        mustSave(supabase.from('real_estate').update({ sort_order: idx }).eq('id', p.id).select('id'), true)
      ));
    }
    saveConfig({ ...config, realEstate: updatedProperties });
  };

  const reorderPlans = async (updatedPlans) => {
    if (supabase) {
      await Promise.all(updatedPlans.map((p, idx) =>
        mustSave(supabase.from('plans').update({ sort_order: idx }).eq('id', p.id).select('id'), true)
      ));
    }
    saveConfig({ ...config, plans: updatedPlans });
  };

  const seedDatabase = async () => {
    if (!supabase) {
      throw new Error("Supabase is not configured. Please set up your .env.local file first.");
    }

    // Defaults are only for a brand new database. Never overwrite real content.
    for (const table of ['plans', 'real_estate', 'testimonials', 'settings']) {
      const { data, error } = await supabase.from(table).select('*').limit(1);
      if (error) throw new Error(error.message);
      if (data.length > 0) throw new Error('The database already has content, so nothing was changed.');
    }

    // Seed settings
    const { error: settingsErr } = await supabase.from('settings').upsert([
      {
        key: 'about_settings',
        value: {
          name: agentConfig.name,
          title: agentConfig.title,
          education: agentConfig.education || 'M.Com',
          licBadge: agentConfig.licBadge || 'Authorized Advisor: LIC, Tata AIG, Care Health, Star Health',
          experience: agentConfig.experience,
          familiesSecured: agentConfig.familiesSecured,
          claimsSettled: agentConfig.claimsSettled,
          aboutText: agentConfig.aboutText,
          photoUrl: agentConfig.photoUrl,
          photos: agentConfig.photos || []
        }
      },
      {
        key: 'contact_settings',
        value: agentConfig.contact
      },
      {
        key: 'slider_settings',
        value: {
          autoPlay: true,
          duration: 5000,
          transitionSpeed: 0.8,
          animationType: 'fade',
          infiniteLoop: true,
          showDots: true,
          showArrows: true
        }
      },
      {
        key: 'site_settings',
        value: {
          logoText: "RR INSURANCE &\nFINANCIAL SERVICES",
          logoUrl: "",
          faviconUrl: "",
          primaryColor: "#cfa844",
          secondaryColor: "#050a17",
          seoTitle: "Shamsuddin Ratnani | Authorized LIC Insurance & Real Estate Consultant",
          seoDescription: "Secure your family's future and grow your wealth with Shamsuddin Ratnani, authorized senior LIC insurance advisor.",
          seoKeywords: "LIC Agent, Life Insurance Corporation, Shamsuddin Ratnani, Financial Planner, Term Insurance"
        }
      },
      {
        key: 'gallery_settings',
        value: [
          { id: 'g1', url: '/assets/shamsuddin-suit1.jpg', caption: 'Professional Portrait' },
          { id: 'g2', url: '/assets/shamsuddin-suit2.jpg', caption: 'Financial Advisory Session' },
          { id: 'g3', url: '/assets/shamsuddin-office1.jpg', caption: 'Office Consultation Room' },
          { id: 'g4', url: '/assets/shamsuddin-office2.jpg', caption: 'Client Meeting' },
          { id: 'g5', url: '/assets/shamsuddin-event.jpg', caption: 'Award Ceremony' }
        ]
      },
      {
        key: 'hero',
        value: {
          badge: "Authorized Advisor: LIC, Tata AIG, Care Health, Star Health",
          title: "SECURE YOUR FUTURE WITH INSURANCE & REAL ESTATE",
          description: "Protect your family, health, assets, and investments with trusted insurance solutions and premium real estate opportunities.",
          primaryButtonText: "GET FREE QUOTE",
          secondaryButtonText: "EXPLORE SERVICES",
          familiesCount: "1,200+",
          backgroundImage: ""
        }
      }
    ]);
    if (settingsErr) throw new Error("Settings seeding failed: " + settingsErr.message);

    // Seed banners
    const { error: bannersErr } = await supabase.from('banners').upsert([
      {
        id: 'banner_1',
        badge: "Authorized Advisor: LIC, Tata AIG, Care Health, Star Health",
        title: "SECURE YOUR FUTURE WITH INSURANCE & REAL ESTATE",
        description: "Protect your family, health, assets, and investments with trusted insurance solutions and premium real estate opportunities.",
        primary_button_text: "GET FREE QUOTE",
        secondary_button_text: "EXPLORE SERVICES",
        families_count: "1,200+",
        background_image: "",
        hidden: false,
        sort_order: 0
      },
      {
        id: 'banner_2',
        badge: "Premium Real Estate Ventures in Hyderabad",
        title: "PREMIUM REAL ESTATE PORTFOLIO",
        description: "Explore luxury villas, commercial spaces, and high-yielding land investments in Hyderabad's prime growth corridors.",
        primary_button_text: "EXPLORE PORTFOLIO",
        secondary_button_text: "BOOK CONSULTATION",
        families_count: "1,200+",
        background_image: "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&q=80&w=1920",
        hidden: false,
        sort_order: 1
      }
    ]);
    if (bannersErr) throw new Error("Banners seeding failed: " + bannersErr.message);

    // Seed benefits
    const { error: benefitsErr } = await supabase.from('benefits').upsert([
      { id: 'b1', icon: 'Shield', title: 'Sovereign Guarantee', description: 'All LIC policies are backed by the sovereign guarantee of the Government of India, ensuring absolute safety.', hidden: false, sort_order: 0 },
      { id: 'b2', icon: 'Award', title: '18+ Years Experience', description: 'Serving clients with trust, helping them navigate complex financial options and securing their assets.', hidden: false, sort_order: 1 },
      { id: 'b3', icon: 'Heart', title: '99.2% Claim Settlement', description: 'Hassle-free claims processing with dedicated support when you and your family need it the most.', hidden: false, sort_order: 2 },
      { id: 'b4', icon: 'TrendingUp', title: 'Wealth Appreciation', description: 'Expert guidance on real estate investments in high-growth corridors of Hyderabad to build passive wealth.', hidden: false, sort_order: 3 },
      { id: 'b5', icon: 'Users', title: '1,200+ Secured Families', description: 'A growing community of satisfied clients who trust us for their life, health, and property needs.', hidden: false, sort_order: 4 },
      { id: 'b6', icon: 'Clock', title: '24/7 Dedicated Support', description: 'Direct assistance via WhatsApp, phone, or email to answer any inquiries or help during emergencies.', hidden: false, sort_order: 5 }
    ]);
    if (benefitsErr) throw new Error("Benefits seeding failed: " + benefitsErr.message);

    // Seed media
    const mediaToInsert = agentConfig.media.map(m => ({
      id: m.id,
      file_name: m.file_name,
      original_name: m.original_name,
      file_url: m.file_url,
      file_size: m.file_size,
      mime_type: m.mime_type,
      width: m.width,
      height: m.height,
      uploaded_at: m.uploaded_at
    }));
    const { error: mediaErr } = await supabase.from('media').upsert(mediaToInsert);
    if (mediaErr) throw new Error("Media seeding failed: " + mediaErr.message);

    // Seed testimonials
    const testimonialsToInsert = agentConfig.testimonials.map((t, idx) => ({
      id: t.id,
      client_name: t.client_name,
      client_location: t.client_location,
      policy_name: t.policy_name,
      review: t.review,
      image_id: t.image_id,
      hidden: false,
      sort_order: idx
    }));
    const { error: testimonialsErr } = await supabase.from('testimonials').upsert(testimonialsToInsert);
    if (testimonialsErr) throw new Error("Testimonials seeding failed: " + testimonialsErr.message);

    // Seed partners
    const partnersToInsert = agentConfig.partners.map((p, idx) => ({
      id: p.id,
      name: p.name,
      category: p.category,
      logo: p.logo,
      description: p.description,
      button_text: p.buttonText || 'VIEW PLANS',
      button_link: p.buttonLink || '',
      hidden: false,
      sort_order: idx
    }));
    const { error: partnersErr } = await supabase.from('partners').upsert(partnersToInsert);
    if (partnersErr) throw new Error("Partners seeding failed: " + partnersErr.message);

    // Seed plans
    const plansToInsert = agentConfig.plans.map((p, idx) => ({
      id: p.id,
      title: p.title,
      provider: p.provider,
      category: p.category,
      tagline: p.tagline,
      icon: p.icon,
      description: p.description,
      logo: p.logo,
      image: p.image,
      benefits: p.benefits,
      eligibility: p.eligibility,
      hidden: false,
      sort_order: idx
    }));
    const { error: plansInsertErr } = await supabase.from('plans').upsert(plansToInsert);
    if (plansInsertErr) throw new Error("Plans seeding failed: " + plansInsertErr.message);

    // Seed real estate
    const propertiesToInsert = agentConfig.realEstate.map((p, idx) => ({
      id: p.id,
      title: p.title,
      category: p.category,
      location: p.location,
      type: p.type,
      benefits: p.benefits,
      price: p.price,
      image: p.image,
      price_card_image: p.priceCardImage || '',
      map_image: p.mapImage || '',
      developer: p.developer,
      approvals: p.approvals || [],
      gift: p.gift || '',
      highlights: p.highlights || [],
      investment_benefits: p.investmentBenefits || [],
      location_advantages: p.locationAdvantages || [],
      trust_badges: p.trustBadges || [],
      status: p.status || 'Available',
      featured: p.featured || false,
      hidden: p.hidden || false,
      sort_order: idx
    }));
    const { error: propertiesInsertErr } = await supabase.from('real_estate').upsert(propertiesToInsert);
    if (propertiesInsertErr) throw new Error("Real estate seeding failed: " + propertiesInsertErr.message);

    // Trigger local state updates to refresh UI immediately
    const updatedConfig = {
      ...agentConfig,
      services: config?.services || defaultServices,
      plans: plansToInsert,
      realEstate: propertiesToInsert,
      testimonials: testimonialsToInsert,
      banners: [
        {
          id: 'banner_1',
          badge: "Authorized Advisor: LIC, Tata AIG, Care Health, Star Health",
          title: "SECURE YOUR FUTURE WITH INSURANCE & REAL ESTATE",
          description: "Protect your family, health, assets, and investments with trusted insurance solutions and premium real estate opportunities.",
          primaryButtonText: "GET FREE QUOTE",
          secondaryButtonText: "EXPLORE SERVICES",
          familiesCount: "1,200+",
          backgroundImage: "",
          hidden: false
        },
        {
          id: 'banner_2',
          badge: "Premium Real Estate Ventures in Hyderabad",
          title: "PREMIUM REAL ESTATE PORTFOLIO",
          description: "Explore luxury villas, commercial spaces, and high-yielding land investments in Hyderabad's prime growth corridors.",
          primaryButtonText: "EXPLORE PORTFOLIO",
          secondaryButtonText: "BOOK CONSULTATION",
          familiesCount: "1,200+",
          backgroundImage: "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&q=80&w=1920",
          hidden: false
        }
      ],
      partners: partnersToInsert.map(p => mapDbToPartner(p)),
      benefits: [
        { id: 'b1', icon: 'Shield', title: 'Sovereign Guarantee', description: 'All LIC policies are backed by the sovereign guarantee of the Government of India, ensuring absolute safety.', hidden: false, sort_order: 0 },
        { id: 'b2', icon: 'Award', title: '18+ Years Experience', description: 'Serving clients with trust, helping them navigate complex financial options and securing their assets.', hidden: false, sort_order: 1 },
        { id: 'b3', icon: 'Heart', title: '99.2% Claim Settlement', description: 'Hassle-free claims processing with dedicated support when you and your family need it the most.', hidden: false, sort_order: 2 },
        { id: 'b4', icon: 'TrendingUp', title: 'Wealth Appreciation', description: 'Expert guidance on real estate investments in high-growth corridors of Hyderabad to build passive wealth.', hidden: false, sort_order: 3 },
        { id: 'b5', icon: 'Users', title: '1,200+ Secured Families', description: 'A growing community of satisfied clients who trust us for their life, health, and property needs.', hidden: false, sort_order: 4 },
        { id: 'b6', icon: 'Clock', title: '24/7 Dedicated Support', description: 'Direct assistance via WhatsApp, phone, or email to answer any inquiries or help during emergencies.', hidden: false, sort_order: 5 }
      ],
      media: mediaToInsert
    };
    saveConfig(updatedConfig);
  };


  // Customer enquiries. The database only returns these to signed-in admins.
  const loadEnquiries = useCallback(async () => {
    setEnquiriesError('');
    const [quotesRes, contactsRes] = await Promise.all([
      supabase.from('quotes').select('*').order('timestamp', { ascending: false }),
      supabase.from('contacts').select('*').order('timestamp', { ascending: false })
    ]);
    const error = quotesRes.error || contactsRes.error;
    if (error) {
      setEnquiriesError(error.message);
      return;
    }
    setQuotes(quotesRes.data);
    setContacts(contactsRes.data.map(c => ({ ...c, propertyInterest: c.property_interest })));
  }, []);

  const clearEnquiries = useCallback(() => {
    setQuotes([]);
    setContacts([]);
  }, []);

  const submitQuote = (newLead) => insertEnquiry('quotes', newLead);

  const updateQuoteStatus = async (id, status) => {
    await mustSave(supabase.from('quotes').update({ status }).eq('id', id).select('id'), true);
    setQuotes(prev => prev.map(q => q.id === id ? { ...q, status } : q));
  };

  const deleteQuote = async (id) => {
    await mustSave(supabase.from('quotes').delete().eq('id', id).select('id'), true);
    setQuotes(prev => prev.filter(q => q.id !== id));
  };

  const submitContact = ({ propertyInterest, ...contact }) =>
    insertEnquiry('contacts', { ...contact, property_interest: propertyInterest || '' });

  const updateContactStatus = async (id, status) => {
    await mustSave(supabase.from('contacts').update({ status }).eq('id', id).select('id'), true);
    setContacts(prev => prev.map(c => c.id === id ? { ...c, status } : c));
  };

  const deleteContact = async (id) => {
    await mustSave(supabase.from('contacts').delete().eq('id', id).select('id'), true);
    setContacts(prev => prev.filter(c => c.id !== id));
  };

  return (
    <AppContext.Provider value={{
      agentConfig: config,
      quotes,
      contacts,
      loading,
      enquiriesError,
      loadPlanImage,
      loadAllPlanImages,
      hasAllPlanImages,
      loadEnquiries,
      clearEnquiries,
      updateHero,
      updateAbout,
      updateContact,
      updateSocials,
      updateSettings,
      addPlan,
      updatePlan,
      deletePlan,
      addBenefit,
      updateBenefit,
      deleteBenefit,
      addTestimonial,
      updateTestimonial,
      deleteTestimonial,
      addMediaItem,
      renameMediaItem,
      deleteMediaItem,
      addGalleryImage,
      deleteGalleryImage,
      saveServices,
      addRealEstate,
      updateRealEstate,
      deleteRealEstate,
      submitQuote,
      updateQuoteStatus,
      deleteQuote,
      submitContact,
      updateContactStatus,
      deleteContact,
      addBanner,
      updateBanner,
      deleteBanner,
      updateSliderSettings,
      addPartner,
      updatePartner,
      deletePartner,
      reorderPartners,
      reorderBanners,
      reorderProperties,
      reorderPlans,
      seedDatabase
    }}>
      {!loading && children}
    </AppContext.Provider>
  );
};
