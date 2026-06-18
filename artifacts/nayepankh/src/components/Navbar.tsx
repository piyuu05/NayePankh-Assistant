import * as React from "react";
import { Link } from "wouter";
import { Leaf, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Home", href: "#hero" },
    { name: "About", href: "#about" },
    { name: "AI Assistant", href: "#chatbot" },
    { name: "Volunteer", href: "#volunteer" },
    { name: "Donate", href: "#donate" },
    { name: "Events", href: "#events" },
    { name: "FAQ", href: "#faq" },
    { name: "Contact", href: "#contact" },
  ];

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-white/90 backdrop-blur-md shadow-sm py-3"
          : "bg-transparent py-5"
      }`}
    >
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between">
          <a
            href="#hero"
            onClick={(e) => scrollToSection(e, "#hero")}
            className="flex items-center gap-2 group"
          >
            <div className="bg-primary text-white p-2 rounded-lg group-hover:scale-105 transition-transform">
              <Leaf className="w-5 h-5" />
            </div>
            <span className={`font-bold text-xl tracking-tight ${isScrolled ? "text-primary" : "text-white"}`}>
              NayePankh
            </span>
          </a>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-6">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => scrollToSection(e, link.href)}
                className={`text-sm font-medium transition-colors hover:text-accent ${
                  isScrolled ? "text-foreground/80" : "text-white/90"
                }`}
              >
                {link.name}
              </a>
            ))}
            <Button
              className={isScrolled ? "bg-primary" : "bg-white text-primary hover:bg-white/90"}
              onClick={() => {
                const el = document.querySelector("#volunteer");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
            >
              Volunteer Now
            </Button>
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            className={`lg:hidden p-2 rounded-md ${isScrolled ? "text-primary" : "text-white"}`}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileMenuOpen && (
        <div className="lg:hidden absolute top-full left-0 right-0 bg-white shadow-lg border-t border-border animate-in slide-in-from-top-2">
          <nav className="flex flex-col p-4">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => scrollToSection(e, link.href)}
                className="py-3 px-4 text-foreground font-medium border-b border-border/50 hover:bg-muted transition-colors"
              >
                {link.name}
              </a>
            ))}
            <div className="p-4">
              <Button
                className="w-full bg-primary"
                onClick={() => {
                  setMobileMenuOpen(false);
                  const el = document.querySelector("#volunteer");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }}
              >
                Volunteer Now
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
