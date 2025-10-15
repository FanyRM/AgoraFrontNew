import { Icon } from "@iconify/react";
import { ReactNode } from "react";

export type NavItem = {
  section: string;
  groupAccess: string[];
  items: {
    url: string;
    textKey: string;
    icon: ReactNode;
  }[];
};

export const NavigationItems: NavItem[] = [
  {
    section: "Navbar.Clientes",
    groupAccess: ["Administrator"],
    items: [
      {
        url: "/dashboard/systems",
        textKey: "Page.AdministrarTenants",
        icon: <Icon
          icon="mdi:server-outline"
          className="h-7 w-7 text-slate-400 dark:text-slate-300"
        />
      },
      {
        url: "/dashboard/users",
        textKey: "Page.Users",
        icon: <Icon
          icon="mdi:account-cog-outline"
          className="h-7 w-7 text-blue-400 dark:text-blue-300"
        />
      },
    ],
  },
  {
    section: "Navbar.Clientes",
    groupAccess: ["Manager"],
    items: [
      {
        url: "/dashboard/configuration",
        textKey: "Page.TagConfiguration",
        icon: <Icon
          icon="mdi:cog-outline"
          className="h-7 w-7 text-purple-400 dark:text-purple-300"
        />
      },
    ],
  },
  {
    section: "Navbar.General",
    groupAccess: ["Manager"],
    items: [
      {
        url: "/dashboard/participants",
        textKey: "Page.Personal",
        icon: <Icon
          icon="mdi:account-group-outline"
          className="h-7 w-7 text-emerald-400 dark:text-emerald-300"
        />,
      },
      {
        url: "/dashboard/forms",
        textKey: "Page.FormList",
        icon: <Icon
          icon="mdi:file-document-outline"
          className="h-7 w-7 text-cyan-400 dark:text-cyan-300"
        />
      },
    ],
  },
  {
    section: "",
    groupAccess: ["Viewer"],
    items: [],
  },
];