"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BreadCrumb } from "primereact/breadcrumb";
import type { MenuItem } from "primereact/menuitem";

export default function MenuBar() {
  const pathname = usePathname();

  const items: MenuItem[] = [
    {
      label: "Dépenses",
      url: "/",
    },
    {
      label: "Comptabilité",
      url: "/accounting",
    },
    ...(pathname === "/report"
      ? [
          {
            label: "Rapport",
          },
        ]
      : []),
  ].map((item) => {
    const isActive = Boolean(item.url) && pathname === item.url;

    return {
      ...item,
      template: (templateItem) =>
        templateItem.url ? (
          <Link
            href={templateItem.url}
            className="p-menuitem-link"
            aria-current={isActive ? "page" : undefined}
          >
            <span
              className="p-menuitem-text"
              style={isActive ? { color: "#0D89EC" } : undefined}
            >
              {templateItem.label}
            </span>
          </Link>
        ) : (
          <span
            className="p-menuitem-text"
            style={{ color: "#0D89EC" }}
            aria-current="page"
          >
            {templateItem.label}
          </span>
        ),
    };
  });

  const home: MenuItem = {
    icon: "pi pi-home",
    url: "/",
    template: () => (
      <Link
        href="/"
        className="p-menuitem-link"
        aria-label="Accueil"
        aria-current={pathname === "/" ? "page" : undefined}
      >
        <span className="pi pi-home p-menuitem-icon" />
      </Link>
    ),
  };

  return <BreadCrumb model={items} home={home} />;
}
