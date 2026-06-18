import * as React from "react";
import { motion, useInView } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Heart, Users, CheckCircle, MapPin } from "lucide-react";

export function HeroSection() {
  return (
    <section
      id="hero"
      className="relative min-h-[100dvh] flex items-center justify-center pt-20 overflow-hidden bg-primary"
    >
      {/* Abstract Background Elements */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-accent/40 blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-secondary/30 blur-[120px]" />
        <div className="absolute top-[30%] right-[20%] w-[20%] h-[20%] rounded-full bg-white/20 blur-[80px]" />
      </div>

      <div className="container relative z-10 px-4 md:px-6">
        <div className="flex flex-col items-center text-center max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <span className="inline-block py-1 px-3 rounded-full bg-white/10 text-white border border-white/20 backdrop-blur-sm text-sm font-medium mb-6">
              Empowering India's Future
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
            className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight text-white mb-6 leading-tight"
          >
            Give <span className="text-accent">Wings</span> to Dreams
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="text-lg md:text-xl text-white/90 mb-10 max-w-2xl font-light"
          >
            NayePankh Foundation is dedicated to uplifting underprivileged youth through education, mentorship, and community development. Join us in shaping a brighter tomorrow.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
            className="flex flex-col sm:flex-row gap-4 mb-16 w-full sm:w-auto"
          >
            <Button
              size="lg"
              className="bg-accent text-accent-foreground hover:bg-accent/90 text-lg px-8 py-6 rounded-full"
              onClick={() => document.querySelector("#volunteer")?.scrollIntoView({ behavior: "smooth" })}
            >
              Join as Volunteer
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="bg-transparent border-white text-white hover:bg-white/10 text-lg px-8 py-6 rounded-full"
              onClick={() => document.querySelector("#donate")?.scrollIntoView({ behavior: "smooth" })}
            >
              Donate Now
            </Button>
          </motion.div>

          {/* Stats Grid */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease: "easeOut" }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 w-full"
          >
            <StatCard icon={<Heart />} value="5000+" label="Youth Empowered" />
            <StatCard icon={<Users />} value="120+" label="Active Volunteers" />
            <StatCard icon={<CheckCircle />} value="15+" label="Active Programs" />
            <StatCard icon={<MapPin />} value="8" label="Cities Reached" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function StatCard({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="flex flex-col items-center p-4 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10">
      <div className="text-accent mb-3 h-8 w-8 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full">
        {icon}
      </div>
      <div className="text-3xl md:text-4xl font-bold text-white mb-1">{value}</div>
      <div className="text-sm text-white/70 font-medium text-center">{label}</div>
    </div>
  );
}
