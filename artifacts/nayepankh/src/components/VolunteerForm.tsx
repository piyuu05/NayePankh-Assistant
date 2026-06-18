import { useState } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle, Heart, Clock, Award } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useCreateVolunteer } from "@workspace/api-client-react";

const skills = [
  "Teaching",
  "Mentoring",
  "Technology",
  "Fundraising",
  "Event Management",
  "Social Media",
  "Design",
  "Research",
];

const schema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().min(10, "Phone number must be at least 10 digits").max(15),
  city: z.string().min(2, "City is required"),
  age: z.string().min(1, "Age is required"),
  occupation: z.string().min(2, "Occupation is required"),
  availability: z.string().min(1, "Please select your availability"),
  selectedSkills: z.array(z.string()).min(1, "Please select at least one skill"),
  message: z.string().min(10, "Please write at least 10 characters about your motivation"),
});

type FormValues = z.infer<typeof schema>;

const perks = [
  { icon: Award, text: "Volunteer Certificate" },
  { icon: Heart, text: "Community Impact" },
  { icon: Clock, text: "Flexible Hours" },
];

export function VolunteerForm() {
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();
  const createVolunteer = useCreateVolunteer();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      city: "",
      age: "",
      occupation: "",
      availability: "",
      selectedSkills: [],
      message: "",
    },
  });

  const toggleSkill = (skill: string, current: string[]) => {
    if (current.includes(skill)) {
      return current.filter((s) => s !== skill);
    }
    return [...current, skill];
  };

  const onSubmit = (values: FormValues) => {
    createVolunteer.mutate(
      {
        data: {
          fullName: values.fullName,
          email: values.email,
          phone: values.phone,
          city: values.city,
          age: values.age,
          occupation: values.occupation,
          availability: values.availability,
          skills: values.selectedSkills,
          message: values.message,
        },
      },
      {
        onSuccess: () => {
          setSubmitted(true);
          toast({
            title: "Registration Successful!",
            description: "Welcome to the NayePankh family. We'll be in touch within 48 hours.",
          });
        },
        onError: () => {
          toast({
            title: "Submission Failed",
            description: "Something went wrong. Please try again.",
            variant: "destructive",
          });
        },
      }
    );
  };

  return (
    <section id="volunteer" className="py-24 bg-white">
      <div className="container mx-auto px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7 }}
          className="text-center mb-12"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-4">
            Make a Difference
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Volunteer Registration
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Join our community of changemakers. Every hour you give creates ripples of impact that last a lifetime.
          </p>
        </motion.div>

        <div className="max-w-5xl mx-auto grid lg:grid-cols-5 gap-8">
          {/* Left Panel */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-2 rounded-3xl bg-primary p-8 text-white flex flex-col justify-between"
          >
            <div>
              <h3 className="text-2xl font-bold mb-4">Why Volunteer with Us?</h3>
              <p className="text-white/80 leading-relaxed mb-8">
                Volunteering with NayePankh is more than giving time — it's about transforming lives, including your own.
              </p>
              <ul className="space-y-4">
                {[
                  "Work with passionate changemakers",
                  "Develop new skills and leadership",
                  "Make a measurable social impact",
                  "Flexible remote and on-ground roles",
                  "Mentored by industry professionals",
                  "Part of a 120+ volunteer community",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-white/90">
                    <CheckCircle className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                    <span className="text-sm">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-8 pt-8 border-t border-white/20">
              <div className="grid grid-cols-3 gap-4">
                {perks.map((perk) => {
                  const Icon = perk.icon;
                  return (
                    <div key={perk.text} className="text-center">
                      <div className="w-10 h-10 mx-auto rounded-xl bg-white/10 flex items-center justify-center mb-2">
                        <Icon className="w-5 h-5 text-accent" />
                      </div>
                      <div className="text-xs text-white/70 font-medium">{perk.text}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Form */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="lg:col-span-3 rounded-3xl border border-border/60 bg-white p-8 shadow-sm"
          >
            {submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="h-full flex flex-col items-center justify-center text-center py-8"
              >
                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                  <CheckCircle className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-2xl font-bold text-foreground mb-3">
                  Welcome to the Family!
                </h3>
                <p className="text-muted-foreground max-w-sm">
                  Your registration has been saved. Our team will contact you within 48 hours with next steps.
                </p>
                <Button
                  variant="outline"
                  className="mt-6"
                  onClick={() => {
                    setSubmitted(false);
                    form.reset();
                  }}
                >
                  Register Another Volunteer
                </Button>
              </motion.div>
            ) : (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="fullName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Arjun Sharma" data-testid="input-full-name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Address</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="arjun@email.com" data-testid="input-email" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number</FormLabel>
                          <FormControl>
                            <Input placeholder="+91 98765 43210" data-testid="input-phone" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>City</FormLabel>
                          <FormControl>
                            <Input placeholder="New Delhi" data-testid="input-city" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="age"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Age</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="25" data-testid="input-age" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="occupation"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Occupation</FormLabel>
                          <FormControl>
                            <Input placeholder="Software Engineer" data-testid="input-occupation" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="availability"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Availability</FormLabel>
                        <FormControl>
                          <select
                            {...field}
                            data-testid="select-availability"
                            className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                          >
                            <option value="">Select your availability</option>
                            <option value="weekdays">Weekdays only</option>
                            <option value="weekends">Weekends only</option>
                            <option value="both">Both Weekdays & Weekends</option>
                            <option value="remote">Remote only</option>
                          </select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="selectedSkills"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Skills / Interests</FormLabel>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {skills.map((skill) => (
                            <button
                              type="button"
                              key={skill}
                              data-testid={`skill-${skill.toLowerCase().replace(/\s+/g, "-")}`}
                              onClick={() =>
                                field.onChange(toggleSkill(skill, field.value))
                              }
                              className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
                                field.value.includes(skill)
                                  ? "bg-primary text-white border-primary"
                                  : "bg-white text-foreground border-border hover:border-primary hover:text-primary"
                              }`}
                            >
                              {skill}
                            </button>
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Why do you want to volunteer?</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Share your motivation, experience, or what drives you to make a difference..."
                            rows={4}
                            data-testid="textarea-message"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    disabled={createVolunteer.isPending}
                    data-testid="button-submit-volunteer"
                    className="w-full py-6 text-base rounded-xl"
                  >
                    {createVolunteer.isPending ? "Submitting..." : "Register as Volunteer"}
                  </Button>
                </form>
              </Form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
