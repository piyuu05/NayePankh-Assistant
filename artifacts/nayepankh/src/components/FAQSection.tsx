import { motion } from "framer-motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "How do I become a volunteer with NayePankh?",
    a: "Volunteering is simple! Fill out the registration form on this page. After submission, our team will contact you within 48 hours with an orientation call and onboarding details. No prior experience is required — just a genuine desire to make a difference.",
  },
  {
    q: "How much time do I need to commit as a volunteer?",
    a: "We typically ask for 4–8 hours per week. However, we have flexible options — you can volunteer as little as 2 hours per week for remote roles or choose event-based volunteering where you participate in specific camps and drives.",
  },
  {
    q: "Who is eligible to volunteer with NayePankh?",
    a: "Anyone above the age of 16 who is passionate about social impact can volunteer. We welcome students, working professionals, homemakers, and senior citizens. International volunteers can also participate in our remote programs.",
  },
  {
    q: "Is my donation eligible for tax exemption under 80G?",
    a: "Yes! NayePankh Foundation is registered under Section 80G of the Income Tax Act. All donations are eligible for 50% tax exemption. You'll receive an official receipt via email within 48 hours of your donation. Please provide your PAN number while donating.",
  },
  {
    q: "What education programs does NayePankh run?",
    a: "We run five core programs: Shiksha Yatra (free tutoring for Classes 6–12), Digital Disha (computer literacy), Aakar Mentorship (1-on-1 mentoring), Swabhimaan Scholarship (merit-based financial support), and Community Camps (life skills and health). All programs are free for beneficiaries.",
  },
  {
    q: "How are my funds utilized?",
    a: "We follow a strict 90-10 model — 90% of every donation goes directly to programs and beneficiaries, and only 10% covers administrative costs. We publish an annual transparency report that details fund utilization. You can request a copy from info@nayepankh.org.",
  },
  {
    q: "Do volunteers receive a certificate?",
    a: "Yes! Volunteers who complete at least 3 months of active service receive an official Volunteer Certificate from NayePankh Foundation. After 6 months, you can also request a Letter of Recommendation. Short-term event volunteers (minimum 8 hours) receive a digital certificate.",
  },
  {
    q: "Can I volunteer remotely or from a different city?",
    a: "Absolutely. We have robust remote volunteering programs including online tutoring, content creation, social media management, curriculum development, and fundraising outreach. Remote volunteers are equally recognized and valued, and receive all the same benefits as on-ground volunteers.",
  },
];

export function FAQSection() {
  return (
    <section id="faq" className="py-24 bg-gradient-to-b from-emerald-50/30 to-white">
      <div className="container mx-auto px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7 }}
          className="text-center mb-14"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-4">
            Got Questions?
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Everything you need to know about volunteering, donating, and our programs.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="max-w-3xl mx-auto"
        >
          <Accordion type="single" collapsible className="space-y-3">
            {faqs.map((faq, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
              >
                <AccordionItem
                  value={`faq-${i}`}
                  className="rounded-2xl border border-border/60 bg-white px-6 shadow-sm overflow-hidden"
                  data-testid={`faq-item-${i}`}
                >
                  <AccordionTrigger
                    className="text-left font-semibold text-foreground hover:no-underline py-5 text-[15px] leading-snug hover:text-primary transition-colors"
                    data-testid={`faq-trigger-${i}`}
                  >
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed pb-5 text-sm">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              </motion.div>
            ))}
          </Accordion>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-center mt-12"
        >
          <p className="text-muted-foreground">
            Still have questions?{" "}
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                document.querySelector("#contact")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="text-primary font-semibold hover:underline"
            >
              Contact our team
            </a>{" "}
            — we respond within 24 hours.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
