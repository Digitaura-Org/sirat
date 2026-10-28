import { ReactNode } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import MobileQuickNav from "./MobileQuickNav";
import PwaInstallPrompt from "./PwaInstallPrompt";
import { useTranslation } from "react-i18next";

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const { i18n } = useTranslation();
  return (
    <div className={`min-h-screen flex flex-col pb-20 lg:pb-0 ${i18n.language === "ar" ? "font-arabic" : ""}`} dir={i18n.language === "ar" ? "rtl" : "ltr"}>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <MobileQuickNav />
      <PwaInstallPrompt />
    </div>
  );
};

export default Layout;
