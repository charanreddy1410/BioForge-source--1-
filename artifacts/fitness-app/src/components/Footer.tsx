import { Instagram, Mail, Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-sidebar mt-12">
      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div>
            <h3 className="font-black text-lg text-foreground mb-2">Form&Fuel</h3>
            <p className="text-sm text-muted-foreground">
              Your AI-powered health and fitness companion designed specifically for India.
            </p>
          </div>

          {/* Creator Info */}
          <div>
            <h4 className="font-semibold text-foreground mb-3">Founded By</h4>
            <p className="text-sm text-muted-foreground mb-1">Charan Kumar Obulareddy</p>
            <p className="text-xs text-muted-foreground">
              Dedicated to promoting health and fitness in India through technology and traditional wellness practices.
            </p>
          </div>

          {/* Contact & Social */}
          <div>
            <h4 className="font-semibold text-foreground mb-3">Connect With Us</h4>
            <div className="space-y-2">
              <a
                href="mailto:thecharaninsights@gmail.com"
                className="flex items-center gap-2 text-sm text-primary hover:underline group"
              >
                <Mail size={16} />
                <span>thecharaninsights@gmail.com</span>
              </a>
              <a
                href="https://www.instagram.com/thecharaninsights/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm text-primary hover:underline group"
              >
                <Instagram size={16} />
                <span>@thecharaninsights</span>
              </a>
            </div>
          </div>
        </div>

        {/* Features Highlight */}
        <div className="border-t border-border pt-6 mb-6">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">What We Offer</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              "AI Food Scanner",
              "Smart Workouts",
              "Yoga & Meditation",
              "Health Insights",
              "Fitness Plans",
              "Health News",
              "Personalized Guidance",
              "Indian Nutrition Focus",
            ].map((feature) => (
              <span
                key={feature}
                className="text-xs text-muted-foreground px-2 py-1 rounded bg-sidebar-accent"
              >
                {feature}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="border-t border-border pt-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Form&Fuel. All rights reserved. Built with{" "}
            <Heart size={12} className="inline text-red-500" /> for India's health.
          </p>
          <div className="flex gap-4 text-xs text-muted-foreground">
            <a href="#" className="hover:text-foreground transition">
              Privacy Policy
            </a>
            <a href="#" className="hover:text-foreground transition">
              Terms of Service
            </a>
            <a href="#" className="hover:text-foreground transition">
              Contact Us
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
