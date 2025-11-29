"use client";

import Link from "next/link";
import { PackageIcon } from "lucide-react";
import { SidebarMenu, SidebarGroup, SidebarGroupLabel, SidebarMenuButton } from "@/components/ui/sidebar";

const NavProduct = () => {
  const items = [
    {
      url: "/product",
      isActive: false,
      icon: PackageIcon,
      title: "Products",
    },
  ];

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Product</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => (
          <SidebarMenuButton asChild key={item.title} tooltip={item.title}>
            <Link href={item.url}>
              <item.icon />
              <span>{item.title}</span>
            </Link>
          </SidebarMenuButton>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
};

export default NavProduct;
