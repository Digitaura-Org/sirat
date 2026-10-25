import { motion } from "framer-motion";

interface IslamicHeaderProps {
  title: string;
  subtitle?: string;
  arabicText?: string;
  className?: string;
}

const IslamicHeader = ({ title, subtitle, arabicText, className = "" }: IslamicHeaderProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`text-center ${className}`}
    >
      {/* Decorative top ornament */}
      <div className="flex justify-center mb-4">
        <svg width="120" height="24" viewBox="0 0 120 24" className="text-accent">
          <path d="M0 12 Q15 0 30 12 Q45 24 60 12 Q75 0 90 12 Q105 24 120 12" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
          <circle cx="60" cy="12" r="3" fill="currentColor" opacity="0.6" />
          <circle cx="30" cy="12" r="2" fill="currentColor" opacity="0.4" />
          <circle cx="90" cy="12" r="2" fill="currentColor" opacity="0.4" />
        </svg>
      </div>

      {/* Arabic calligraphy accent */}
      {arabicText && (
        <p className="font-arabic text-2xl text-accent/80 mb-2" dir="rtl" lang="ar">
          {arabicText}
        </p>
      )}

      <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-3">{title}</h1>

      {subtitle && (
        <p className="text-muted-foreground max-w-lg mx-auto">{subtitle}</p>
      )}

      {/* Ornamental divider below */}
      <div className="ornamental-divider max-w-xs mx-auto mt-6">
        <span className="text-accent text-lg">✦</span>
      </div>
    </motion.div>
  );
};

export default IslamicHeader;