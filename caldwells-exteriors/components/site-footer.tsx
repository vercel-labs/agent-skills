import Link from "next/link";
import { ArrowUpRight, ArrowUp } from "lucide-react";
import { services } from "@/lib/services";
import { site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Link className="brand-lockup brand-lockup-light" href="/">
              <span className="brand-mark" aria-hidden="true">C</span>
              <span className="brand-copy">
                <span className="brand-name">Caldwell&apos;s</span>
                <span className="brand-subtitle">EXTERIORS</span>
              </span>
            </Link>
            <p>{site.tagline}</p>
          </div>
          <div className="footer-column">
            <span className="footer-label">EXPLORE</span>
            <Link href="/#home">Home</Link>
            <Link href="/#services">Services</Link>
            <Link href="/#work">Our Work</Link>
            <Link href="/#about">About</Link>
          </div>
          <div className="footer-column">
            <span className="footer-label">SERVICES</span>
            {services.map((service) => (
              <Link href={`/services/${service.slug}`} key={service.slug}>{service.name}</Link>
            ))}
          </div>
          <div className="footer-column footer-contact">
            <span className="footer-label">A LOCAL STANDARD</span>
            <p>Serving {site.city}, {site.region}</p>
            <p>Contact details to be added</p>
            <span className="social-placeholder">Social links to be added</span>
            <Link className="footer-quote" href="/#contact">
              Request a Quote <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Caldwell&apos;s Exteriors. All rights reserved.</span>
          <span>Made for a clearer view.</span>
          <Link href="/#home" className="back-to-top" aria-label="Back to top"><ArrowUp size={16} aria-hidden="true" /></Link>
        </div>
      </div>
    </footer>
  );
}
