import { motion } from "framer-motion";
import { Calendar, MapPin, ArrowRight, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

const events = [
  {
    id: 1,
    title: "Annual Education Camp",
    date: "July 15, 2026",
    location: "Delhi, NCR",
    category: "Education",
    categoryColor: "bg-emerald-100 text-emerald-700",
    description:
      "A 2-day residential camp for 200+ underprivileged children featuring interactive learning, expert sessions, and hands-on workshops in STEM, arts, and life skills.",
    spots: 30,
    accent: "from-emerald-600 to-emerald-800",
  },
  {
    id: 2,
    title: "Youth Leadership Workshop",
    date: "August 3, 2026",
    location: "Mumbai, Maharashtra",
    category: "Mentorship",
    categoryColor: "bg-sky-100 text-sky-700",
    description:
      "A full-day intensive workshop where young changemakers develop public speaking, decision-making, and leadership skills through real-world simulations.",
    spots: 20,
    accent: "from-sky-600 to-sky-800",
  },
  {
    id: 3,
    title: "Tree Plantation Drive",
    date: "August 20, 2026",
    location: "Bengaluru, Karnataka",
    category: "Community",
    categoryColor: "bg-lime-100 text-lime-700",
    description:
      "Join 500+ volunteers and youth beneficiaries in planting 2,000 trees across city parks, schools, and community spaces. Lunch and refreshments provided.",
    spots: 200,
    accent: "from-lime-600 to-green-800",
  },
  {
    id: 4,
    title: "Skill Development Bootcamp",
    date: "September 5, 2026",
    location: "Pune, Maharashtra",
    category: "Skills",
    categoryColor: "bg-amber-100 text-amber-700",
    description:
      "A 3-day intensive bootcamp covering digital literacy, communication, job readiness, and financial awareness for students entering the workforce.",
    spots: 50,
    accent: "from-amber-500 to-orange-700",
  },
];

export function EventsSection() {
  const { toast } = useToast();
  const [registered, setRegistered] = useState<number[]>([]);

  const handleRegister = (eventId: number, eventTitle: string) => {
    setRegistered((prev) => [...prev, eventId]);
    toast({
      title: "Registration Confirmed!",
      description: `You've registered for "${eventTitle}". Check your email for confirmation.`,
    });
  };

  return (
    <section id="events" className="py-24 bg-white">
      <div className="container mx-auto px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-4">
            Get Involved
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Upcoming Events
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Join us on the ground. Every event is a chance to connect, contribute, and create change.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {events.map((event, i) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              className="group rounded-3xl border border-border/60 bg-white overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col"
              data-testid={`card-event-${event.id}`}
            >
              {/* Color band */}
              <div className={`h-2 bg-gradient-to-r ${event.accent}`} />

              <div className="p-7 flex flex-col flex-1">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <Badge className={`${event.categoryColor} border-0 text-xs font-semibold px-3 py-1`}>
                    {event.category}
                  </Badge>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Users className="w-3.5 h-3.5" />
                    <span>{event.spots} volunteer spots</span>
                  </div>
                </div>

                <h3 className="text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                  {event.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed mb-5 flex-1">
                  {event.description}
                </p>

                <div className="flex flex-col sm:flex-row sm:items-center gap-3 text-sm text-muted-foreground mb-5">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-primary flex-shrink-0" />
                    <span className="font-medium">{event.date}</span>
                  </div>
                  <div className="hidden sm:block w-1 h-1 rounded-full bg-muted-foreground/40" />
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
                    <span>{event.location}</span>
                  </div>
                </div>

                <Button
                  className="w-full rounded-xl group/btn"
                  variant={registered.includes(event.id) ? "outline" : "default"}
                  disabled={registered.includes(event.id)}
                  onClick={() => handleRegister(event.id, event.title)}
                  data-testid={`button-register-event-${event.id}`}
                >
                  {registered.includes(event.id) ? (
                    "Registered"
                  ) : (
                    <>
                      Register Now
                      <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
                    </>
                  )}
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
