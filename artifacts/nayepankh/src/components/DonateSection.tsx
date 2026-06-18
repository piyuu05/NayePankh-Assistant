import { motion } from "framer-motion";
import { Heart, Shield, Copy, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

const tiers = [
  {
    name: "Supporter",
    amount: "₹500",
    amountNum: 500,
    color: "border-emerald-200",
    badge: "bg-emerald-50 text-emerald-700",
    impact: "Funds 1 month of education for a child",
    perks: [
      "Digital Thank You Certificate",
      "80G Tax Exemption Receipt",
      "Monthly Impact Newsletter",
      "Donor Recognition on Website",
    ],
    featured: false,
  },
  {
    name: "Champion",
    amount: "₹2,000",
    amountNum: 2000,
    color: "border-primary",
    badge: "bg-primary/10 text-primary",
    impact: "Sponsors a full quarter of tutoring support",
    perks: [
      "Everything in Supporter",
      "Personalized Impact Report",
      "Name on Annual Report",
      "Invitation to Annual Gala",
      "Direct Updates from Beneficiaries",
    ],
    featured: true,
  },
  {
    name: "Patron",
    amount: "₹5,000",
    amountNum: 5000,
    color: "border-amber-300",
    badge: "bg-amber-50 text-amber-700",
    impact: "Transforms the life of one child for a year",
    perks: [
      "Everything in Champion",
      "Certificate of Patronage",
      "One-on-One Call with Founder",
      "CSR Partnership Opportunity",
      "Dedicated Child Sponsorship Story",
    ],
    featured: false,
  },
];

const paymentMethods = [
  { label: "UPI ID", value: "nayepankh@upi" },
  { label: "Bank Account", value: "1234567890" },
  { label: "IFSC Code", value: "HDFC0001234" },
];

export function DonateSection() {
  const [copied, setCopied] = useState<string | null>(null);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(text);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <section id="donate" className="py-24 bg-gradient-to-b from-emerald-50/40 to-white">
      <div className="container mx-auto px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-4">
            Support Our Cause
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Donate & Create Impact
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6">
            Every rupee you give goes directly toward educating and empowering a child. No overhead, just impact.
          </p>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-50 border border-green-200 text-green-700 text-sm font-semibold">
            <Shield className="w-4 h-4" />
            80G Tax Exemption Available on All Donations
          </div>
        </motion.div>

        {/* Tiers */}
        <div className="grid md:grid-cols-3 gap-6 mb-16 max-w-5xl mx-auto">
          {tiers.map((tier, i) => (
            <motion.div
              key={tier.name}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              className={`rounded-3xl border-2 ${tier.color} bg-white p-8 relative overflow-hidden flex flex-col ${
                tier.featured ? "shadow-xl scale-[1.02]" : ""
              }`}
            >
              {tier.featured && (
                <div className="absolute top-0 right-0 bg-primary text-white text-xs font-bold px-4 py-1 rounded-bl-2xl rounded-tr-3xl">
                  Most Popular
                </div>
              )}
              <div>
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${tier.badge} mb-4`}>
                  {tier.name}
                </span>
                <div className="text-4xl font-bold text-foreground mb-2">{tier.amount}</div>
                <p className="text-sm text-muted-foreground mb-6 italic">"{tier.impact}"</p>
                <ul className="space-y-2 mb-8">
                  {tier.perks.map((perk) => (
                    <li key={perk} className="flex items-center gap-2 text-sm text-foreground/80">
                      <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                      {perk}
                    </li>
                  ))}
                </ul>
              </div>
              <Button
                className={`w-full mt-auto rounded-xl ${
                  tier.featured ? "bg-primary" : "variant-outline border-primary text-primary bg-transparent hover:bg-primary hover:text-white"
                }`}
                variant={tier.featured ? "default" : "outline"}
                data-testid={`button-donate-${tier.name.toLowerCase()}`}
              >
                <Heart className="w-4 h-4 mr-2" />
                Donate {tier.amount}
              </Button>
            </motion.div>
          ))}
        </div>

        {/* Payment Info */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="max-w-3xl mx-auto rounded-3xl bg-primary p-8 md:p-10 text-white"
        >
          <h3 className="text-2xl font-bold mb-2 text-center">Payment Details</h3>
          <p className="text-white/70 text-center text-sm mb-8">Transfer directly or use any UPI app</p>
          <div className="grid sm:grid-cols-3 gap-4">
            {paymentMethods.map((method) => (
              <div
                key={method.label}
                className="rounded-2xl bg-white/10 border border-white/20 p-4 flex flex-col gap-2"
              >
                <span className="text-xs text-white/60 font-medium uppercase tracking-wide">{method.label}</span>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-white font-semibold text-sm">{method.value}</span>
                  <button
                    onClick={() => copyToClipboard(method.value)}
                    data-testid={`button-copy-${method.label.toLowerCase().replace(/\s+/g, "-")}`}
                    className="text-white/60 hover:text-white transition-colors"
                  >
                    {copied === method.value ? (
                      <CheckCircle className="w-4 h-4 text-accent" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
          <p className="text-center text-white/60 text-xs mt-6">
            Bank: HDFC Bank &nbsp;|&nbsp; Account Name: NayePankh Foundation &nbsp;|&nbsp; Type: Current Account
          </p>
          <p className="text-center text-white/50 text-xs mt-2">
            Share PAN number while donating for 80G tax receipt. Receipt will be emailed within 48 hours.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
