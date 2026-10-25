import { ReactNode } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";

interface SectionCardProps {
  icon: ReactNode;
  title: string;
  description: string;
  link: string;
  delay?: number;
}

const SectionCard = ({ icon, title, description, link, delay = 0 }: SectionCardProps) => {
  const { t } = useTranslation();
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
    >
      <Link to={link} className="block group">
        <div className="islamic-card p-6 hover-lift h-full">
          <div className="w-12 h-12 rounded-lg gradient-hero flex items-center justify-center mb-4 text-primary-foreground shadow-sm">
            {icon}
          </div>
          <h3 className="font-display text-xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors">{title}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed mb-4">{description}</p>
          <span className="inline-flex items-center gap-1 text-sm font-medium text-primary group-hover:gap-2 transition-all">
            {t("sections.explore")} <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </span>
        </div>
      </Link>
    </motion.div>
  );
};

export default SectionCard;
