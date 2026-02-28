import { motion } from "framer-motion";
import { ReactNode } from "react";

interface StatCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon: ReactNode;
  delay?: number;
}

export function StatCard({ title, value, description, icon, delay = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className="relative group"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 rounded-2xl blur-xl" />
      <div className="glass-card rounded-2xl p-8 relative overflow-hidden h-full flex flex-col transition-all duration-500 hover:border-primary/30 hover:-translate-y-1">
        <div className="absolute top-0 right-0 p-8 opacity-10 transform translate-x-4 -translate-y-4 group-hover:scale-110 group-hover:opacity-20 transition-all duration-700">
          {icon}
        </div>
        
        <div className="w-12 h-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-6 shadow-inner">
          {icon}
        </div>
        
        <h3 className="text-muted-foreground font-medium text-sm tracking-wide uppercase mb-2">{title}</h3>
        <div className="mt-auto">
          <span className="font-display text-4xl font-semibold text-foreground tracking-tight">
            {value}
          </span>
          {description && (
            <p className="text-sm text-muted-foreground/80 mt-3 font-light leading-relaxed">
              {description}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
