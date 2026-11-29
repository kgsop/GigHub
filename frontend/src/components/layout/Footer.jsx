import { Link } from "react-router-dom";
import { Sparkles, Github, Twitter, Linkedin, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="relative border-t border-white/10 bg-abyss/80">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="space-y-4 md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-gradient shadow-neon">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <span className="font-display text-xl font-bold text-white">
                Gig<span className="gradient-text">Hub</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-ink-secondary">
              The next-generation freelance marketplace connecting visionary clients with top-tier independent talent.
            </p>
            <div className="flex items-center gap-3 pt-1">
              {[
                { icon: Twitter, label: "Twitter", href: "https://twitter.com" },
                { icon: Github, label: "GitHub", href: "https://github.com" },
                { icon: Linkedin, label: "LinkedIn", href: "https://linkedin.com" },
                { icon: Mail, label: "Contact", href: "mailto:hello@gighub.dev" },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-ink-secondary transition-all hover:border-cyan/50 hover:text-cyan"
                >
                  <social.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Marketplace
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-secondary">
              <li>
                <Link to="/projects" className="hover:text-cyan transition-colors">
                  Explore Projects
                </Link>
              </li>
              <li>
                <Link to="/freelancers" className="hover:text-cyan transition-colors">
                  Find Freelancers
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-cyan transition-colors">
                  Start Freelancing
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Company
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-secondary">
              <li>
                <a href="/#how-it-works" className="hover:text-cyan transition-colors">
                  About
                </a>
              </li>
              <li>
                <a href="mailto:hello@gighub.dev" className="hover:text-cyan transition-colors">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Legal
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-secondary">
              <li>
                <Link to="/privacy" className="hover:text-cyan transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-cyan transition-colors">
                  Terms and Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-ink-secondary sm:flex-row">
          <p>&copy; {new Date().getFullYear()} GigHub Freelance Marketplace. All rights reserved.</p>
          <p>Built for high-velocity talent &amp; ambitious teams.</p>
        </div>
      </div>
    </footer>
  );
}
