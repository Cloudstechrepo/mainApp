export interface NavItem {
  label: string;
  icon: string;
  route?: string;
  badge?: number;
  soon?: boolean;
}

export interface NavGroup {
  label: string;
  icon?: string;
  count?: number;
  items?: NavItem[];
}

// Edit this file to change the sidebar – no template changes needed.
export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'DASHBOARD',
    items: [
      { label: 'Dashboard', icon: 'speed', route: '/admin/dashboard' },
    ],
  },
  {
    label: 'WEBSITE PAGES',
    items: [
      { label: 'Home', icon: 'home', route: '/admin/home' },
      { label: 'About Us', icon: 'info', route: '/admin/about-us' },
      { label: 'Vision', icon: 'visibility', route: '/admin/vision' },
      { label: 'Mission', icon: 'flag', route: '/admin/mission' },
      { label: 'Our Services', icon: 'miscellaneous_services', route: '/admin/our-services' },
      { label: 'Careers', icon: 'work', route: '/admin/careers' },
      { label: 'Contact Us', icon: 'mail', route: '/admin/contact-us' },
    ],
  },
  // {
  //   label: 'PUBLISHING',
  //   items: [
  //     { label: 'Posts', icon: 'article', route: '/admin/posts' },
  //     // { label: 'Categories', icon: 'grid_view', route: '/admin/categories' },
  //     // { label: 'Tags', icon: 'local_offer', route: '/admin/tags' },
  //     // { label: 'Pages', icon: 'description', route: '/admin/pages' },
  //     // { label: 'Comments', icon: 'chat_bubble_outline', route: '/admin/comments' },
  //   ],
  // },
  // {
  //   label: 'USER MANAGEMENT',
  //   items: [
  //     { label: 'Users', icon: 'group', route: '/admin/users' },
  //     { label: 'Roles & Permissions', icon: 'verified_user', route: '/admin/roles-permission' },
  //   ],
  // },
  {
    label: 'Manage ACCOUNT',
    items: [
    { label: 'Profile', icon: 'account_circle', route: '/admin/profile' },  
    { label: 'Users', icon: 'group', route: '/admin/users' },
    { label: 'Roles & Permissions', icon: 'verified_user', route: '/admin/roles-permission' },
    ],
  },
];
