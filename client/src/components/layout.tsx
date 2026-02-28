import { ReactNode } from "react";
import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-primary/5 to-transparent pointer-events-none -z-10" />
      <div className="absolute -top-[20%] -right-[10%] w-[50%] h-[50%] rounded-full bg-primary/5 blur-[120px] pointer-events-none -z-10" />
      
      <header className="w-full border-b border-white/5 bg-background/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 flex items-center justify-center shadow-[0_0_15px_rgba(212,175,55,0.15)]">
              <ShieldCheck className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="font-display text-xl font-semibold text-foreground leading-tight">Gentleman Bot</h1>
              <p className="text-xs text-primary/70 font-medium tracking-widest uppercase">At your service</p>
            </div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
            className="hidden sm:flex items-center gap-6 text-sm text-muted-foreground"
          >
            <span className="hover:text-primary transition-colors cursor-pointer duration-300">Dashboard</span>
            <span className="hover:text-primary transition-colors cursor-pointer duration-300">Settings</span>
            <span className="hover:text-primary transition-colors cursor-pointer duration-300">Community</span>
          </motion.div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-6 py-12 lg:py-20">
        {children}
      </main>

      <footer className="w-full border-t border-white/5 py-8 mt-auto">
        <div className="max-w-6xl mx-auto px-6 text-center text-sm text-muted-foreground/60">
          <p className="font-display italic">"Politeness is the flower of humanity."</p>
          <p className="mt-2 text-xs uppercase tracking-widest opacity-50">&copy; {new Date().getFullYear()} Gentleman Bot System</p>
        </div>
      </footer>
    </div>
  );
}
