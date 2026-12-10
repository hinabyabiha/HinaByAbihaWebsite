export type SiteSettings = {
  businessName: string;
  artistName: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  about: string;
  yearsExperience: number;
  whatsapp: string;
  email: string;
  instagram: string;
  serviceAreas: string[];
  workingHours: string;
  currency: string;
  acceptingBookings: boolean;
  policyNote?: string;
  brandDescription?: string;
  heroPrimaryText?: string;
  heroSecondaryText?: string;
  artistPhotoUrl?: string;
  highlights?: string[];
  phone?: string;
  whatsappMessage?: string;
  tiktok?: string;
  facebook?: string;
  youtube?: string;
  locationUrl?: string;
  onlineRequestsNote?: boolean;
  closedMessage?: string;
  minimumNoticeDays?: number;
  notifyWhatsApp?: boolean;
  notifyOwnerEmail?: boolean;
  customerConfirmationEmail?: boolean;
  notificationEmail?: string;
  siteTitle?: string;
  seoDescription?: string;
  shareImage?: string;
  googleVerification?: string;
  logoUrl?: string;
};

// Temporary defaults mirror the seed row. Public components consume this helper,
// so replacing defaults with the cached Supabase row does not require UI edits.
export const defaults: SiteSettings = {
  businessName: "Hina by Abiha",
  artistName: "Abiha",
  tagline: "Handcrafted mehndi for your most beautiful moments",
  heroTitle: "A little henna. A lot of heart.",
  heroSubtitle: "Handcrafted mehndi for your most beautiful moments.",
  about:
    "Hi, I'm Abiha, the hands and heart behind Hina by Abiha. Mehndi has always been more than a design for me. It's the excitement before a wedding, the laughter at an Eid night, the little moment when someone looks at their hands and smiles. Over the past two years I have been creating each design by hand, with close attention to detail, clean lines and patterns that feel personal to you. From delicate minimal designs to full bridal sets, I would love to be part of your special day. Send me a request and let's create something beautiful together.",
  yearsExperience: 2,
  whatsapp: "923431154881",
  email: "hinabyabiha@gmail.com",
  instagram: "@hinabyabiha",
  serviceAreas: ["Sahiwal", "Harappa", "Surrounding areas"],
  workingHours: "10:00 AM â€“ 8:00 PM daily",
  currency: "PKR",
  acceptingBookings: true,
  policyNote:
    "A booking advance may be requested to secure your date. Travel fees depend on location; final details are confirmed with your quote.",
  brandDescription:
    "Thoughtful mehndi designs for bridal, festive and everyday celebrations.",
  heroPrimaryText: "Book your moment",
  heroSecondaryText: "Explore the gallery",
  artistPhotoUrl: "",
  highlights: [
    "2 years of creating",
    "Bridal and party designs",
    "Home service available",
  ],
  phone: "",
  whatsappMessage: "Hi, I would love to ask about your mehndi services.",
  tiktok: "",
  facebook: "",
  youtube: "",
  locationUrl: "",
  onlineRequestsNote: true,
  closedMessage:
    "Online requests are taking a little pause. Please message directly about a future date.",
  minimumNoticeDays: 0,
  notifyWhatsApp: true,
  notifyOwnerEmail: true,
  customerConfirmationEmail: false,
  notificationEmail: "",
  siteTitle: "",
  seoDescription: "",
  shareImage: "",
  googleVerification: "",
  logoUrl: "",
};
