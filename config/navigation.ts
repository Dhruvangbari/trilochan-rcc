export interface NavItem {
  href: string;
  labelKey: "home" | "showroom" | "products" | "gallery" | "about" | "contact";
}

export const publicNavItems: NavItem[] = [
  { href: "/", labelKey: "home" },
  { href: "/showroom", labelKey: "showroom" },
  { href: "/products", labelKey: "products" },
  { href: "/gallery", labelKey: "gallery" },
  { href: "/about", labelKey: "about" },
  { href: "/contact", labelKey: "contact" },
];

export const adminNavItems = [
  { href: "/admin", label: "Overview", icon: "LayoutDashboard" },
  { href: "/admin/analytics", label: "Analytics", icon: "BarChart3" },
  { href: "/admin/visits", label: "Visit Enquiries", icon: "CalendarCheck" },
  { href: "/admin/enquiries", label: "Customer Enquiries", icon: "MessageSquareText" },
  { href: "/admin/products", label: "Products", icon: "Package" },
  { href: "/admin/categories", label: "Categories", icon: "FolderTree" },
  { href: "/admin/stories", label: "Product Stories", icon: "CirclePlay" },
  { href: "/admin/videos", label: "Video Gallery", icon: "Video" },
  { href: "/admin/virtual-tour", label: "360° Virtual Tour", icon: "Compass" },
  { href: "/admin/3d-assets", label: "3D & AR Assets", icon: "Box" },
  { href: "/admin/manufacturing", label: "Manufacturing", icon: "Factory" },
  { href: "/admin/campaigns", label: "Campaigns & Offers", icon: "Sparkles" },
  { href: "/admin/projects", label: "Projects", icon: "Building2" },
  { href: "/admin/gallery", label: "Images & Gallery", icon: "Images" },
  { href: "/admin/quotations", label: "Quotations", icon: "FileText" },
  { href: "/admin/estimator", label: "Wall Preview Config", icon: "Calculator" },
  { href: "/catalogue", label: "Catalogue (Print)", icon: "BookOpen" },
  { href: "/admin/settings", label: "Content, Contact & SEO", icon: "Settings2" },
] as const;
