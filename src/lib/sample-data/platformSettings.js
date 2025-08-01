export const defaultPlatformSettings = {
  siteTitle: 'Alumni Konnect',
  logoUrl: 'https://images.unsplash.com/photo-1470781125250-124de17ebdea',
  siteTitleColor: '#111827',
  siteTitleLastWordColor: '#3b82f6',
  navLinks: [
    { id: "home", name: "Home", path: "/", isVisible: true, order: 1 },
    { id: "directory", name: "Alumni Directory", path: "/directory", isVisible: true, order: 2, showWhenLoggedIn: true },
    { id: "events", name: "Events", path: "/events", isVisible: true, order: 3 },
    { id: "jobs", name: "Board", path: "/jobs", isVisible: true, order: 4, showWhenLoggedIn: true },
    { id: "news", name: "News", path: "/news", isVisible: true, order: 5 },
    { id: "community", name: "Community", path: "/community", isVisible: true, order: 6, showWhenLoggedIn: true },
    { id: "elections", name: "Elections", path: "/elections", isVisible: true, order: 7, showWhenLoggedIn: true },
    { id: "surveys", name: "Surveys", path: "/surveys", isVisible: true, order: 8, showWhenLoggedIn: true },
    { id: "admin", name: "Admin", path: "/admin", isVisible: true, order: 99, isAdminOnly: true }
  ],
  giveButtonConfig: {
    isVisible: true,
    text: "Give",
    url: "https://www.hostinger.com",
    color: "#EF4444"
  },
  navMenuSettings: { isVisible: true },
  footerSettings: {
    footerText: '© 2025 Alumni Konnect. All Rights Reserved.',
    footerLinks: [
      { text: 'Privacy Policy', url: '/privacy' },
      { text: 'Terms of Service', url: '/terms' }
    ]
  },
  paymentSettings: {
    paymentGatewayName: "stripe",
    stripePublishableKey: "pk_test_your_key",
    stripeSecretKey: "sk_test_your_secret",
    stripeMembershipPriceId: "price_your_membership",
    membershipPaymentMethod: 'payment_link',
    membershipPaymentLinkUrl: 'https://buy.stripe.com/test_your_link'
  },
  adminRolesConfig: {
    "Super Admin": { isSystemRole: true, permissions: ["manage_all"] },
    "Alumni Directory Manager": { permissions: ["manage_users", "upload_users", "download_users", "edit_user_profiles"] },
    "Events Creator": { permissions: ["manage_events", "create_events", "check_in_events"] },
    "Events Check-in Staff": { permissions: ["check_in_events"] },
    "Homepage Editor": { permissions: ["edit_homepage"] },
    "Platform Settings Manager": { permissions: ["manage_platform_settings"] },
    "News Manager": { permissions: ["manage_news"] },
    "Job Board Manager": { permissions: ["manage_jobs"] },
    "Community Hub Moderator": { permissions: ["moderate_community"] },
    "Clearance Approver": { permissions: ["approve_clearance"] },
    "Elections Manager": { permissions: ["manage_elections"] },
  }
};