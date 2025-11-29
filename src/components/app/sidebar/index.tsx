"use client";

import Header from "./header";
import * as React from "react";
import NavUser from "./nav-user";
import NavMain from "./nav-main";
import { Bot } from "lucide-react";
import NavProduct from "./nav-product";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader } from "@/components/ui/sidebar";

const data = {
  user: {
    name: "user",
    email: "user@example.com",
    avatar: "/avatars/user.jpg",
  },
  navMain: [
    {
      icon: Bot,
      url: "/chioma",
      title: "Chioma",
      items: [
        { url: "/chioma/playground", title: "Playground" },
        { url: "#", title: "Prompt" },
        { url: "#", title: "Knowledge Base" },
        { url: "#", title: "Fine Tuning" },
      ],
    },
  ],
};

const AppSidebar = ({ className, ...props }: React.ComponentProps<typeof Sidebar>) => {
  return (
    <Sidebar variant="inset" collapsible="icon" {...props}>
      <SidebarHeader>
        <Header />
      </SidebarHeader>
      <SidebarContent>
        <NavProduct />
        <NavMain items={data.navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  );
};

export default AppSidebar;
