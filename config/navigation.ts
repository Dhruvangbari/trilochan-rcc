export interface NavItem {
  href: string;
  labelKey: "home" | "products" | "estimator" | "bulkOrder" | "about" | "contact";
}

export const publicNavItems: NavItem[] = [
  { href: "/", labelKey: "home" },
  { href: "/products", labelKey: "products" },
  { href: "/estimator", labelKey: "estimator" },
  { href: "/bulk-order", labelKey: "bulkOrder" },
  { href: "/about", labelKey: "about" },
  { href: "/contact", labelKey: "contact" },
];

export const adminNavItems = [
  { href: "/admin", label: "Overview", icon: "LayoutDashboard" },
  { href: "/admin/products", label: "Products", icon: "Package" },
  { href: "/admin/categories", label: "Categories", icon: "FolderTree" },
  { href: "/admin/projects", label: "Projects", icon: "Building2" },
  { href: "/admin/gallery", label: "Images & Gallery", icon: "Images" },
  { href: "/admin/enquiries", label: "Customer Enquiries", icon: "MessageSquareText" },
  { href: "/admin/bulk-orders", label: "Bulk Orders", icon: "Truck" },
  { href: "/admin/quotations", label: "Quotations", icon: "FileText" },
  { href: "/admin/estimator", label: "Estimator Settings", icon: "Calculator" },
  { href: "/catalogue", label: "Catalogue (Print)", icon: "BookOpen" },
  { href: "/admin/settings", label: "Content, Contact & SEO", icon: "Settings2" },
] as const;
