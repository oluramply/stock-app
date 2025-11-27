import { Fragment } from "react";
import AppHeader from "@/components/app/header";
import AppSidebar from "@/components/app/sidebar";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";

const Layout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <div className="flex flex-col bg-sidebar h-full rounded-md overflow-y-scroll">
          <AppHeader />
          <Fragment>{children}</Fragment>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default Layout;
