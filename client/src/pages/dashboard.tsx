import { motion } from "framer-motion";
import { Users, Link as LinkIcon, AlertCircle } from "lucide-react";
import { Layout } from "@/components/layout";
import { StatCard } from "@/components/stat-card";
import { AdminList } from "@/components/admin-list";
import { useBotStats, useBotAdmins } from "@/hooks/use-bot";

export default function Dashboard() {
  const { 
    data: stats, 
    isLoading: isLoadingStats, 
    isError: isErrorStats 
  } = useBotStats();
  
  const { 
    data: admins, 
    isLoading: isLoadingAdmins 
  } = useBotAdmins();

  const isError = isErrorStats;

  return (
    <Layout>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="mb-16 max-w-2xl"
      >
        <h1 className="font-display text-4xl md:text-5xl lg:text-6xl text-foreground mb-6 leading-tight">
          Welcome back, <br/>
          <span className="gold-gradient-text italic">sir.</span>
        </h1>
        <p className="text-lg text-muted-foreground/90 leading-relaxed font-light">
          Here is the current state of your community. The bot continues to enforce your parameters with the utmost courtesy and precision, ensuring a welcoming environment for all legitimate guests.
        </p>
      </motion.div>

      {isError ? (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-card rounded-2xl p-8 flex items-start gap-4 border-destructive/20 bg-destructive/5"
        >
          <AlertCircle className="w-6 h-6 text-destructive shrink-0 mt-1" />
          <div>
            <h3 className="text-destructive font-medium mb-1">System Unavailable</h3>
            <p className="text-muted-foreground text-sm">We are currently unable to fetch the latest metrics from the bot server. Please ensure the backend services are operational.</p>
          </div>
        </motion.div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            <StatCard
              title="Total Council Members"
              value={isLoadingStats ? "..." : (stats?.totalAdmins || 0)}
              description="The number of distinguished individuals trusted to manage the bot's directives."
              icon={<Users className="w-10 h-10" strokeWidth={1.5} />}
              delay={0.1}
            />
            
            <StatCard
              title="Required Community"
              value={isLoadingStats ? "..." : (stats?.fjoinSetting || "None Set")}
              description="The exclusive channel guests must join before they are permitted to converse."
              icon={<LinkIcon className="w-10 h-10" strokeWidth={1.5} />}
              delay={0.2}
            />
          </div>

          <AdminList 
            admins={admins || []} 
            isLoading={isLoadingAdmins} 
          />
        </>
      )}
    </Layout>
  );
}
