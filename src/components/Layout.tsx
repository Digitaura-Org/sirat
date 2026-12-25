import { ReactNode } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import MobileQuickNav from "./MobileQuickNav";
import PwaInstallPrompt from "./PwaInstallPrompt";
import RadioMiniPlayer from "./RadioMiniPlayer";
import { useTranslation } from "react-i18next";
import { useRadio } from "@/contexts/RadioContext";

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const { i18n } = useTranslation();
  const { station } = useRadio();
  const isAr = i18n.language === "ar";
  // Leave room for the floating radio bar so it never covers page content.
  const bottomPad = station ? "pb-40 lg:pb-24" : "pb-20 lg:pb-0";
  return (
    <div className={`min-h-screen flex flex-col overflow-x-clip ${bottomPad} ${isAr ? "font-arabic" : ""}`} dir={isAr ? "rtl" : "ltr"}>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <RadioMiniPlayer />
      <MobileQuickNav />
      <PwaInstallPrompt />
    </div>
  );
};

export default Layout;
