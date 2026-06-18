import { useState } from "react";
import { motion } from "framer-motion";
import { Leaf, Heart, Send } from "lucide-react";
import { SiInstagram, SiX, SiYoutube } from "react-icons/si";
import { Linkedin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

const footerLinks = [
  {
    heading: "Organization",
    links: [
      { name: "About Us", href: "#about" },
      { name: "Our Programs", href: "#about" },
      { name: "Events", href: "#events" },
      { name: "Annual Report", href: "#" },
    ],
  },
  {
    heading: "Get Involved",
    links: [
      { name: "Volunteer", href: "#volunteer" },
      { name: "Donate", href: "#donate" },
      { name: "Corporate CSR", href: "#contact" },
      { name: "Partner With Us", href: "#contact" },
    ],
  },
  {
    heading: "Support",
    links: [
      { name: "FAQ", href: "#faq" },
      { name: "Contact", href: "#contact" },
      { name: "Privacy Policy", href: "#" },
      { name: "Terms of Service", href: "#" },
    ],
  },
];

const socials = [
  { Icon: SiInstagram, label: "Instagram", href: "#" },
  { Icon: SiX, label: "X", href: "#" },
  { Icon: Linkedin, label: "LinkedIn", href: "#" },
  { Icon: SiYoutube, label: "YouTube", href: "#" },
];

const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
  if (href.startsWith("#")) {
    e.preventDefault();
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }
};

export function Footer() {
  const [email, setEmail] = useState("");
  const { toast } = useToast();

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) return;
    toast({ title: "Subscribed!", description: "You'll receive our monthly impact stories." });
    setEmail("");
  };

  return (
    <footer className="bg-primary text-white pt-16 pb-8">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="bg-white/10 p-2 rounded-lg">
                <Leaf className="w-5 h-5 text-accent" />
              </div>
              <span className="font-bold text-xl">NayePankh</span>
            </div>
            <p className="text-white/70 leading-relaxed text-sm mb-6 max-w-xs">
              Giving wings to dreams — one child, one opportunity, one life at a time. Together, we build the India of tomorrow.
            </p>
            <div className="flex gap-3 mb-8">
              {socials.map(({ Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  data-testid={`footer-social-${label.toLowerCase()}`}
                  className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-white/60 hover:bg-white/20 hover:text-white transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>

            {/* Newsletter */}
            <div>
              <div className="text-sm font-semibold mb-3">Get Monthly Impact Stories</div>
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  data-testid="input-newsletter-email"
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:border-accent focus:ring-accent text-sm"
                />
                <Button
                  type="submit"
                  size="icon"
                  className="bg-accent hover:bg-accent/90 flex-shrink-0"
                  data-testid="button-newsletter-subscribe"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </div>
          </div>

          {/* Links */}
          {footerLinks.map((section) => (
            <div key={section.heading}>
              <h4 className="font-bold text-sm uppercase tracking-wider text-white/50 mb-4">
                {section.heading}
              </h4>
              <ul className="space-y-2.5">
                {section.links.map((link) => (
                  <li key={link.name}>
                    <a
                      href={link.href}
                      onClick={(e) => scrollToSection(e, link.href)}
                      className="text-white/70 hover:text-white text-sm transition-colors hover:underline underline-offset-2"
                    >
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-white/40 text-xs text-center sm:text-left">
            &copy; {new Date().getFullYear()} NayePankh Foundation. All rights reserved. Registered NGO under Section 12A & 80G.
          </p>
          <p className="text-white/40 text-xs flex items-center gap-1">
            Made with <Heart className="w-3 h-3 text-accent inline" /> for India's future
          </p>
        </div>
      </div>
    </footer>
  );
}
