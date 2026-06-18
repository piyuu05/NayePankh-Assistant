import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";
import { BookOpen, Users, Sprout, Award, Target, Eye } from "lucide-react";

const pillars = [
  {
    icon: BookOpen,
    title: "Education",
    description:
      "We provide free tutoring, scholarships, and learning resources to children who lack access to quality education.",
    color: "bg-emerald-50 text-emerald-700",
  },
  {
    icon: Users,
    title: "Mentorship",
    description:
      "Connecting youth with experienced professionals who guide them toward their goals and help them realize their potential.",
    color: "bg-amber-50 text-amber-700",
  },
  {
    icon: Sprout,
    title: "Community",
    description:
      "Building strong, resilient communities through drives, events, and programs that create lasting social change.",
    color: "bg-sky-50 text-sky-700",
  },
];

const stats = [
  { value: "2015", label: "Founded" },
  { value: "50+", label: "Corporate Partners" },
  { value: "₹2Cr+", label: "Funds Disbursed" },
  { value: "98%", label: "Impact Rate" },
];

export function AboutSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="about" className="py-24 bg-white" ref={ref}>
      <div className="container mx-auto px-4 md:px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-4">
            Our Story
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            About NayePankh Foundation
          </h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Founded in 2015, NayePankh Foundation (meaning "New Wings") has been
            at the forefront of youth empowerment across India. We believe every
            child deserves the opportunity to soar — regardless of their
            background or circumstances.
          </p>
        </motion.div>

        {/* Mission / Vision */}
        <div className="grid md:grid-cols-2 gap-8 mb-20">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="rounded-3xl bg-primary p-8 md:p-10 text-white relative overflow-hidden"
          >
            <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/5" />
            <div className="absolute -bottom-10 -left-10 w-32 h-32 rounded-full bg-white/5" />
            <div className="relative z-10">
              <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center mb-6">
                <Target className="w-6 h-6 text-accent" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Our Mission</h3>
              <p className="text-white/85 leading-relaxed text-base">
                To empower underprivileged youth by providing them with the
                education, skills, and mentorship they need to transform their
                lives and become leaders of tomorrow's India.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="rounded-3xl border-2 border-primary/20 bg-white p-8 md:p-10 relative overflow-hidden"
          >
            <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-primary/5" />
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
              <Eye className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-2xl font-bold text-foreground mb-4">Our Vision</h3>
            <p className="text-muted-foreground leading-relaxed text-base">
              An India where every child, irrespective of economic background,
              has access to quality education and equal opportunity — a nation
              where talent, not privilege, determines destiny.
            </p>
          </motion.div>
        </div>

        {/* Impact Pillars */}
        <div className="grid md:grid-cols-3 gap-6 mb-20">
          {pillars.map((pillar, i) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 40 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.2 + i * 0.1 }}
                className="rounded-2xl border border-border/60 bg-white p-8 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group"
              >
                <div className={`w-14 h-14 rounded-2xl ${pillar.color} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
                  <Icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-3">{pillar.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{pillar.description}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Stats Bar */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="rounded-3xl bg-gradient-to-r from-primary to-emerald-600 p-8 md:p-10"
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={isInView ? { opacity: 1, scale: 1 } : {}}
                transition={{ duration: 0.5, delay: 0.5 + i * 0.08 }}
                className="text-white"
              >
                <div className="text-4xl md:text-5xl font-bold mb-2">{stat.value}</div>
                <div className="text-white/70 font-medium text-sm">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Values */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="mt-16 text-center"
        >
          <div className="flex flex-wrap justify-center gap-3">
            {["Transparency", "Accountability", "Compassion", "Innovation", "Inclusivity", "Sustainability"].map(
              (value) => (
                <span
                  key={value}
                  className="px-5 py-2 rounded-full border-2 border-primary/20 text-primary font-semibold text-sm bg-primary/5 hover:bg-primary hover:text-white transition-colors cursor-default"
                >
                  {value}
                </span>
              )
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
