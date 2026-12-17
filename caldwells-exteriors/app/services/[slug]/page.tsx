import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { Reveal } from "@/components/reveal";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getService, services } from "@/lib/services";
import { site } from "@/lib/site";

type ServicePageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return {};

  return {
    title: `${service.name} in ${site.city}, ${site.stateCode}`,
    description: `${service.name} for exceptional homes in ${site.city}, Georgia. ${service.description}`,
    alternates: { canonical: `/services/${service.slug}` },
  };
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  return (
    <>
      <SiteHeader solid />
      <a className="skip-link" href="#main-content">Skip to content</a>
      <main id="main-content" className="service-page">
        <section className="service-hero">
          <Image src={service.image} alt={service.imageAlt} fill priority sizes="100vw" />
          <div className="service-hero-shade" />
          <div className="container service-hero-content">
            <Link href="/#services" className="service-back"><ArrowLeft size={15} aria-hidden="true" /> ALL SERVICES</Link>
            <span className="eyebrow eyebrow-light"><span className="eyebrow-line" />CALDWELL&apos;S EXTERIORS · {site.city.toUpperCase()}, GA</span>
            <h1>{service.name}<br /><em>in Roswell, GA.</em></h1>
            <p>{service.description}</p>
            <Link className="button button-powder" href="/#contact">Request a Complimentary Quote <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </section>
        <section className="service-detail-section">
          <div className="container service-detail-layout">
            <Reveal>
              <span className="eyebrow"><span className="eyebrow-line" />A HIGHER STANDARD OF CARE</span>
              <h2>Considered care.<br /><em>Clear results.</em></h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p>{service.detail}</p>
              <p>We serve homes in Roswell, Georgia. Every property and surface is different, so we begin with a conversation about your home and what it needs.</p>
              {service.slug === "roof-cleaning" && <p className="service-safety-note">Roof cleaning uses methods suited to the roof material. High-pressure washing is not recommended for roofs.</p>}
              {service.slug === "soft-washing" && <p className="service-safety-note">Soft washing is for suitable delicate surfaces and uses low-pressure methods, not high-pressure cleaning.</p>}
              <Link className="button button-navy" href="/#contact">Talk About Your Home <ArrowRight size={16} aria-hidden="true" /></Link>
            </Reveal>
          </div>
        </section>
        <section className="service-related section">
          <div className="container">
            <div className="service-related-heading">
              <span className="eyebrow"><span className="eyebrow-line" />EXPLORE OUR SERVICES</span>
              <h2>Thoughtful care,<br /><em>from every angle.</em></h2>
            </div>
            <div className="related-links">
              {services.filter((item) => item.slug !== service.slug).map((item) => (
                <Link href={`/services/${item.slug}`} key={item.slug}>
                  <span>{item.name}</span><ArrowRight size={16} aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
