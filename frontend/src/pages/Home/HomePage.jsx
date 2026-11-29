import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Sparkles,
  ArrowRight,
  Briefcase,
  Users,
  ShieldCheck,
  Zap,
  Layers,
  Award,
  CheckCircle2,
  UserPlus,
  Search,
  Rocket,
  Star,
} from "lucide-react";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import Button from "../../components/common/Button";
import ProjectCard from "../../components/cards/ProjectCard";
import FreelancerCard from "../../components/cards/FreelancerCard";
import PredictiveArcScene from "../../components/animations/PredictiveArcScene";
import ScrollReveal from "../../components/animations/ScrollReveal";
import AnimatedCounter from "../../components/animations/AnimatedCounter";
import { projectService } from "../../services/projectService";
import { userService } from "../../services/userService";

const DEMO_PROJECTS = [
  {
    _id: "demo-1",
    title: "AI-Powered Analytics Dashboard UI",
    description:
      "Design and implement a dark-mode real-time telemetry dashboard using React, Tailwind CSS, and interactive charts.",
    budget: 2800,
    skills: ["React", "Tailwind CSS", "TypeScript", "Charts"],
    deadline: new Date(Date.now() + 14 * 86400000).toISOString(),
    status: "open",
    client: { name: "NovaLabs AI (Demo)" },
  },
  {
    _id: "demo-2",
    title: "Scalable Node.js Payment Microservice",
    description:
      "Build a resilient webhook and invoice processing backend with MongoDB, Express, and idempotent retries.",
    budget: 3500,
    skills: ["Node.js", "Express", "MongoDB", "REST API"],
    deadline: new Date(Date.now() + 21 * 86400000).toISOString(),
    status: "open",
    client: { name: "FinFlow Systems (Demo)" },
  },
  {
    _id: "demo-3",
    title: "3D Interactive Product Showcase",
    description:
      "Create an engaging WebGL hero experience and responsive product landing page with smooth Framer Motion transitions.",
    budget: 2200,
    skills: ["Three.js", "React", "Framer Motion", "UI/UX"],
    deadline: new Date(Date.now() + 10 * 86400000).toISOString(),
    status: "in progress",
    client: { name: "Aether Studio (Demo)" },
  },
];

const DEMO_FREELANCERS = [
  {
    _id: "demo-f1",
    name: "Aria Vance",
    skills: ["React", "Next.js", "Three.js", "Tailwind"],
    bio: "Creative frontend engineer crafting high-converting SaaS interfaces and interactive 3D web experiences.",
    averageRating: 4.95,
    totalReviews: 28,
  },
  {
    _id: "demo-f2",
    name: "Marcus Chen",
    skills: ["Node.js", "MongoDB", "AWS", "GraphQL"],
    bio: "Full-stack backend architect specializing in high-throughput APIs and distributed cloud systems.",
    averageRating: 4.88,
    totalReviews: 19,
  },
  {
    _id: "demo-f3",
    name: "Elena Rostova",
    skills: ["UI/UX Design", "Figma", "Design Systems", "Prototyping"],
    bio: "Product designer building futuristic dark-mode design systems for AI and fintech startups.",
    averageRating: 4.92,
    totalReviews: 34,
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [projectsAreDemo, setProjectsAreDemo] = useState(false);
  const [freelancers, setFreelancers] = useState([]);
  const [freelancersAreDemo, setFreelancersAreDemo] = useState(false);

  useEffect(() => {
    let active = true;

    const loadShowcaseData = async () => {
      try {
        const projRes = await projectService.getProjects({ limit: 6, sort: "newest" });
        if (active) {
          if (projRes?.projects?.length > 0) {
            setProjects(projRes.projects.slice(0, 6));
            setProjectsAreDemo(false);
          } else {
            setProjects(DEMO_PROJECTS);
            setProjectsAreDemo(true);
          }
        }
      } catch {
        if (active) {
          setProjects(DEMO_PROJECTS);
          setProjectsAreDemo(true);
        }
      }

      try {
        const freeRes = await userService.searchFreelancers({
          limit: 6,
          sort: "rating_desc",
        });
        if (active) {
          if (freeRes?.freelancers?.length > 0) {
            setFreelancers(freeRes.freelancers.slice(0, 6));
            setFreelancersAreDemo(false);
          } else {
            setFreelancers(DEMO_FREELANCERS);
            setFreelancersAreDemo(true);
          }
        }
      } catch {
        if (active) {
          setFreelancers(DEMO_FREELANCERS);
          setFreelancersAreDemo(true);
        }
      }
    };

    loadShowcaseData();
    return () => {
      active = false;
    };
  }, []);

  const steps = [
    {
      num: "01",
      title: "Create an Account",
      desc: "Sign up in seconds as a Client ready to hire or a Freelancer showcasing your specialized craft.",
      icon: UserPlus,
      accent: "text-purple-glow border-purple/30 bg-purple/10",
    },
    {
      num: "02",
      title: "Find Opportunities or Talent",
      desc: "Filter projects by budget, skills, and status—or discover top-rated freelancers backed by verified reviews.",
      icon: Search,
      accent: "text-cyan border-cyan/30 bg-cyan/10",
    },
    {
      num: "03",
      title: "Collaborate & Complete Projects",
      desc: "Accept proposals, track active work through completion, and leave transparent ratings for the community.",
      icon: Rocket,
      accent: "text-pink-glow border-pink/30 bg-pink/10",
    },
  ];

  const benefits = [
    {
      title: "Easy Collaboration",
      desc: "Streamlined proposal submissions and instant acceptance workflows keep projects moving fast.",
      icon: Zap,
    },
    {
      title: "Secure Workflow",
      desc: "Role-based access control and JWT-secured APIs protect every client and freelancer action.",
      icon: ShieldCheck,
    },
    {
      title: "Transparent Project Management",
      desc: "Clear project lifecycles from Open to In Progress to Completed with zero guesswork.",
      icon: Layers,
    },
    {
      title: "Skilled Professionals",
      desc: "Search freelancers by verified skill tags and real aggregated client review ratings.",
      icon: Award,
    },
    {
      title: "Simple User Experience",
      desc: "Purpose-built dashboards for Clients, Freelancers, and Admins with zero clutter.",
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="relative min-h-screen bg-void text-ink-primary">
      <Navbar />

      {/* Full-page ThreeUI Predictive Arc background */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <PredictiveArcScene className="h-full w-full" />
        {/* Subtle readability overlay & ambient neon glow */}
        <div className="absolute inset-0 bg-gradient-to-b from-void/40 via-void/55 to-void/85" />
        <div className="absolute -top-40 -left-32 h-96 w-96 rounded-full bg-purple/15 blur-[130px]" />
        <div className="absolute top-1/3 -right-32 h-96 w-96 rounded-full bg-cyan/10 blur-[130px]" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-pink/10 blur-[130px]" />
      </div>

      {/* HERO SECTION */}
      <section className="relative z-10 overflow-hidden pt-28 pb-20 lg:pt-36 lg:pb-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-purple/35 bg-purple/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-purple-glow">
                <Sparkles className="h-3.5 w-3.5 text-cyan" />
                THE FUTURE OF FREELANCING
              </div>

              <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
                Where <span className="gradient-text">Talent</span> Meets{" "}
                <span className="gradient-text">Opportunity.</span>
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-ink-secondary sm:text-lg">
                Discover opportunities, connect with talented professionals, and
                turn great ideas into extraordinary work.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Button size="lg" onClick={() => navigate("/projects")}>
                  Explore Projects
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => navigate("/register")}
                >
                  Start Freelancing
                </Button>
              </div>
            </motion.div>

            {/* Right Floating UI Showcase over Full-Page Predictive Arc */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="relative lg:col-span-6"
            >
              <div className="relative h-[320px] w-full overflow-hidden rounded-3xl border border-white/15 bg-card/25 backdrop-blur-md shadow-[0_0_60px_rgba(139,92,246,0.2)] sm:h-[400px]">
                {/* Subtle Floating UI Elements */}
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                  className="pointer-events-none absolute left-4 top-4 z-20 hidden rounded-2xl border border-white/15 bg-card/85 px-4 py-3 backdrop-blur-xl sm:block"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan/20 text-cyan">
                      <Briefcase className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">Full-Stack AI SaaS</p>
                      <p className="text-[11px] text-cyan">$4,200 • Open Project</p>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  animate={{ y: [0, 8, 0] }}
                  transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                  className="pointer-events-none absolute bottom-4 right-4 z-20 hidden rounded-2xl border border-white/15 bg-card/85 px-4 py-3 backdrop-blur-xl sm:block"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-gradient text-xs font-bold text-white">
                      AV
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">Aria Vance</p>
                      <p className="flex items-center gap-1 text-[11px] text-amber-300">
                        <Star className="h-3 w-3 fill-amber-300" /> 4.95 • React &amp; Three.js
                      </p>
                    </div>
                  </div>
                </motion.div>

                <div className="pointer-events-none absolute bottom-4 left-4 z-20 flex flex-wrap gap-1.5">
                  {["React", "Node.js", "UI/UX", "MongoDB"].map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/15 bg-abyss/80 px-2.5 py-1 text-[11px] font-medium text-ink-primary backdrop-blur-md"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* STATISTICS SECTION (Clearly marked sample/demo data) */}
      <section className="relative z-10 border-y border-white/10 bg-abyss/60 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center justify-center">
            <span className="rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
              Sample / Demo Marketplace Metrics
            </span>
          </div>
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {[
              { label: "Projects Completed", value: 1240, suffix: "+" },
              { label: "Active Freelancers", value: 850, suffix: "+" },
              { label: "Happy Clients", value: 490, suffix: "+" },
              { label: "Total Opportunities", value: 3120, suffix: "+" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="glass-card rounded-2xl p-6 text-center"
              >
                <p className="font-display text-3xl font-bold gradient-text sm:text-4xl">
                  <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                </p>
                <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="relative z-10 py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan">
              Simple Workflow
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
              How <span className="gradient-text">GigHub</span> Works
            </h2>
            <p className="mt-3 text-sm text-ink-secondary sm:text-base">
              From posting your first project to delivering verified work in three clear steps.
            </p>
          </ScrollReveal>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <ScrollReveal key={step.num} delay={idx * 0.1}>
                  <div className="neon-border-card h-full rounded-2xl p-6">
                    <div className="mb-5 flex items-center justify-between">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-xl border ${step.accent}`}
                      >
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className="font-display text-3xl font-bold text-white/10">
                        {step.num}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-white">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                      {step.desc}
                    </p>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* FEATURED PROJECTS */}
      <section className="relative z-10 border-t border-white/10 bg-abyss/40 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-purple-glow">
                  Live Marketplace
                </p>
                {projectsAreDemo && (
                  <span className="rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                    Demo Data
                  </span>
                )}
              </div>
              <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
                Featured Projects
              </h2>
            </div>
            <Button variant="secondary" size="sm" onClick={() => navigate("/projects")}>
              View All Projects
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, idx) => (
              <ProjectCard
                key={project._id}
                project={project}
                index={idx}
                onViewDetails={(p) =>
                  projectsAreDemo
                    ? navigate("/projects")
                    : navigate(`/projects/${p._id}`)
                }
              />
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED FREELANCERS */}
      <section className="relative z-10 border-t border-white/10 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan">
                  Top Rated Specialists
                </p>
                {freelancersAreDemo && (
                  <span className="rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                    Demo Data
                  </span>
                )}
              </div>
              <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
                Featured Freelancers
              </h2>
            </div>
            <Button variant="secondary" size="sm" onClick={() => navigate("/freelancers")}>
              <Users className="h-4 w-4 text-cyan" />
              Find Freelancers
            </Button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {freelancers.map((freelancer, idx) => (
              <FreelancerCard
                key={freelancer._id}
                freelancer={freelancer}
                index={idx}
                onViewProfile={(f) =>
                  freelancersAreDemo
                    ? navigate("/freelancers")
                    : navigate(`/freelancers/${f._id}`, { state: { freelancer: f } })
                }
              />
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE GIGHUB */}
      <section className="relative z-10 border-t border-white/10 bg-abyss/40 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-pink-glow">
              Built Different
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
              Why Choose <span className="gradient-text">GigHub</span>
            </h2>
          </ScrollReveal>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {benefits.map((item, idx) => {
              const Icon = item.icon;
              return (
                <ScrollReveal key={item.title} delay={idx * 0.06}>
                  <div className="glass-card h-full rounded-2xl p-6 hover:border-purple/40 transition-colors">
                    <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-subtle border border-purple/30 text-cyan">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                      {item.desc}
                    </p>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="relative z-10 py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="relative overflow-hidden rounded-3xl border border-purple/40 bg-brand-subtle p-8 text-center shadow-neon sm:p-14">
              <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
                Ready to Build Something Amazing?
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm text-ink-secondary sm:text-base">
                Join GigHub today to launch your next project or take on high-impact freelance work.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Button size="lg" onClick={() => navigate("/register?role=freelancer")}>
                  Join as Freelancer
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => navigate("/register?role=client")}
                >
                  Hire a Freelancer
                </Button>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <Footer />
    </div>
  );
}
