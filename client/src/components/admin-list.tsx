import { motion } from "framer-motion";
import { format } from "date-fns";
import { Shield, User, Clock, Key } from "lucide-react";
import type { BotAdmin } from "@shared/schema";

interface AdminListProps {
  admins: BotAdmin[];
  isLoading: boolean;
}

export function AdminList({ admins, isLoading }: AdminListProps) {
  if (isLoading) {
    return (
      <div className="glass-card rounded-2xl p-8 mt-12 animate-pulse">
        <div className="h-8 w-48 bg-white/5 rounded-md mb-8"></div>
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-20 w-full bg-white/5 rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="mt-16"
    >
      <div className="flex items-center justify-between mb-8 px-2">
        <div>
          <h2 className="font-display text-2xl text-foreground">Trusted Council</h2>
          <p className="text-muted-foreground text-sm mt-1">The distinguished members managing the system.</p>
        </div>
        <div className="p-2 rounded-full bg-primary/10 text-primary border border-primary/20">
          <Shield className="w-5 h-5" />
        </div>
      </div>

      {admins.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center border-dashed border-white/10">
          <Key className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
          <h3 className="font-display text-xl text-foreground mb-2">No Council Members Yet</h3>
          <p className="text-muted-foreground">Promote users via the bot to grant them administrative privileges.</p>
        </div>
      ) : (
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 bg-white/[0.02]">
                  <th className="px-6 py-5 text-xs font-semibold tracking-widest text-muted-foreground uppercase">Member</th>
                  <th className="px-6 py-5 text-xs font-semibold tracking-widest text-muted-foreground uppercase">Telegram ID</th>
                  <th className="px-6 py-5 text-xs font-semibold tracking-widest text-muted-foreground uppercase">Appointed By</th>
                  <th className="px-6 py-5 text-xs font-semibold tracking-widest text-muted-foreground uppercase">Date Appointed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {admins.map((admin, idx) => (
                  <motion.tr 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.5 + (idx * 0.1) }}
                    key={admin.id} 
                    className="group hover:bg-white/[0.03] transition-colors duration-300"
                  >
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-secondary to-background border border-white/10 flex items-center justify-center group-hover:border-primary/30 group-hover:shadow-[0_0_10px_rgba(212,175,55,0.1)] transition-all duration-300">
                          <User className="w-4 h-4 text-primary/70" />
                        </div>
                        <div>
                          <p className="text-foreground font-medium">{admin.username || 'Anonymous'}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">Admin Level 1</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <code className="text-xs bg-black/40 px-2 py-1 rounded text-muted-foreground border border-white/5">
                        {admin.userId}
                      </code>
                    </td>
                    <td className="px-6 py-5 text-sm text-muted-foreground">
                      {admin.promotedBy ? (
                        <span className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary/50"></span>
                          {admin.promotedBy}
                        </span>
                      ) : (
                        <span className="italic opacity-50">System</span>
                      )}
                    </td>
                    <td className="px-6 py-5 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 opacity-50" />
                        {admin.promotedAt ? format(new Date(admin.promotedAt), 'MMM do, yyyy') : 'Unknown'}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </motion.div>
  );
}
