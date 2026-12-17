import type { Metadata } from "next";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { BeforeAfter } from "@/components/before-after";
import { Hero } from "@/components/hero";
import { ParallaxImage } from "@/components/parallax-image";
import { QuoteForm } from "@/components/quote-form";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { ServicesSection } from "@/components/services-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { services } from "@/lib/services";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Luxury Exterior Cleaning in Roswell, GA",
  description:
    "Premium window cleaning, pressure washing, soft washing, and roof cleaning for exceptional homes in Roswell, Georgia.",
};

const businessSchema = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: site.name,
  areaServed: {
    "@type": "City",
    name: `${site.city}, ${site.stateCode}`,
  },
  description: "Luxury exterior cleaning for homes in Roswell, Georgia.",
  ...(site.url ? { url: site.url } : {}),
  knowsAbout: services.map((service) => service.name),
};

const workExamples = [
  {
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1100&q=85",
    alt: "Bright residential interior with tall windows and a garden view",
    title: "Light, uninterrupted",
    category: "WINDOW CARE · EXAMPLE",
    className: "work-card-tall",
  },
  {
    image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1000&q=85",
    alt: "White contemporary home nestled among mature trees",
    title: "The welcome home",
    category: "EXTERIOR CARE · EXAMPLE",
    className: "",
  },
  {
    image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1100&q=85",
    alt: "Modern home with terrace and expansive glass doors",
    title: "Made for the outdoors",
    category: "HARDSCAPE · EXAMPLE",
    className: "",
  },
  {
    image: "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1100&q=85",
    alt: "Large home exterior with garden landscaping",
    title: "An elevated first impression",
    category: "ROOF & SIDING · EXAMPLE",
    className: "work-card-wide",
  },
];

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(businessSchema) }} />
      <SiteHeader />
      <a className="skip-link" href="#main-content">Skip to content</a>
      <main id="main-content">
        <Hero />

        <section className="intro-section" id="intro">
          <div className="container intro-layout">
            <Reveal>
              <span className="eyebrow"><span className="eyebrow-line" />A CLEARER VIEW. A HIGHER STANDARD.</span>
              <h2 className="intro-title">Luxury Exterior Cleaning<br />for <em>Exceptional Homes.</em></h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="intro-copy">
                The little details change how a home feels. Caldwell&apos;s Exteriors brings thoughtful care to the glass, surfaces, and first impressions that make your home yours.
              </p>
              <Link className="text-link" href="#about">Discover Caldwell&apos;s <ArrowUpRight size={15} aria-hidden="true" /></Link>
            </Reveal>
          </div>
        </section>

        <ServicesSection />

        <section className="why-section" aria-labelledby="why-title">
          <div className="why-image">
            <ParallaxImage
              className="why-parallax"
              src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=85"
              alt="Carefully finished home interior filled with natural light"
              sizes="(max-width: 850px) 100vw, 50vw"
            />
            <span className="why-image-caption">THE BEAUTY IS IN THE DETAILS</span>
          </div>
          <div className="why-content">
            <Reveal>
              <SectionHeading
                eyebrow="THE CALDWELL'S DIFFERENCE"
                titleId="why-title"
                title={<>Elevated Care.<br /><em>Exceptional Results.</em></>}
                description="The way we care for your home matters as much as the result."
              />
              <div className="feature-list">
                <div className="feature-item">
                  <span className="feature-number">01</span>
                  <div><h3>Meticulous Attention to Detail</h3><p>Thoughtful work, with care given to the details others might miss.</p></div>
                  <Check size={17} aria-hidden="true" />
                </div>
                <div className="feature-item">
                  <span className="feature-number">02</span>
                  <div><h3>Respect for Your Home</h3><p>A considerate approach from the first conversation through the final walkthrough.</p></div>
                  <Check size={17} aria-hidden="true" />
                </div>
                <div className="feature-item">
                  <span className="feature-number">03</span>
                  <div><h3>Beautiful, Lasting First Impressions</h3><p>Care that helps bring out the character and curb appeal already there.</p></div>
                  <Check size={17} aria-hidden="true" />
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <BeforeAfter />

        <section className="work-section section" id="work" aria-labelledby="work-title">
          <div className="container">
            <Reveal>
              <div className="work-heading">
                <SectionHeading
                  eyebrow="A STUDY IN DETAIL"
                  title={<>A Home, in its<br />Best Light.</>}
                  description="A glimpse of the details we love to care for."
                />
                <span className="work-disclaimer">EDITORIAL EXAMPLES · NOT CALDWELL&apos;S PROJECTS</span>
              </div>
            </Reveal>
            <div className="work-grid">
              {workExamples.map((item, index) => (
                <Reveal key={item.title} className={`work-card ${item.className}`} delay={index * 0.07}>
                  <div className="work-image">
                    <Image src={item.image} alt={item.alt} fill sizes="(max-width: 720px) 100vw, 50vw" loading="lazy" />
                    <span className="work-number">0{index + 1}</span>
                    <span className="work-open" aria-hidden="true"><ArrowUpRight size={16} /></span>
                  </div>
                  <div className="work-meta"><h3>{item.title}</h3><span>{item.category}</span></div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="about-section" id="about">
          <div className="container about-layout">
            <Reveal className="about-image-wrap">
              <ParallaxImage
                className="about-parallax"
                src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1300&q=85"
                alt="Thoughtfully designed home interior with daylight streaming through large glass doors"
                sizes="(max-width: 850px) 100vw, 48vw"
              />
              <span className="about-image-index">A MORE CONSIDERED APPROACH</span>
            </Reveal>
            <Reveal className="about-copy" delay={0.1}>
              <SectionHeading
                eyebrow="A LOCAL TOUCH"
                title={<>Exterior Care,<br /><em>Elevated.</em></>}
                description="Caldwell's Exteriors is a local exterior cleaning business serving Roswell, Georgia."
              />
              <p>
                Every home has its own character. We take the time to understand the surfaces we&apos;re caring for, communicate clearly, and approach each project with respect for the people who call it home.
              </p>
              <p>
                From a brighter view through the windows to a refreshed first impression, our focus is simple: thoughtful workmanship and a home that feels beautifully cared for.
              </p>
              <Link className="button button-outline" href="#contact">Start a Conversation <ArrowRight size={16} aria-hidden="true" /></Link>
            </Reveal>
          </div>
        </section>

        <section className="quote-section" id="contact" aria-labelledby="quote-title">
          <div className="container quote-layout">
            <div className="quote-intro">
              <Reveal>
                <span className="eyebrow"><span className="eyebrow-line" />YOUR HOME, AT ITS BEST</span>
                <h2 id="quote-title">Let&apos;s Bring Out<br />the Best in <em>Your Home.</em></h2>
                <p>Tell us what you have in mind. We&apos;ll be in touch to learn more about your home and the care it needs.</p>
                <div className="quote-promise">
                  <span className="quote-promise-line" />
                  <span>Thoughtful care begins with a conversation.</span>
                </div>
              </Reveal>
            </div>
            <div className="quote-form-wrap">
              <div className="quote-form-heading">
                <span>01 <i /> 03</span>
                <span>COMPLIMENTARY QUOTE REQUEST</span>
              </div>
              <QuoteForm />
            </div>
          </div>
        </section>

        <section className="closing-band" aria-label="Caldwell's Exteriors service area">
          <div className="container closing-band-inner">
            <span>CALDWELL&apos;S EXTERIORS</span>
            <p>A clearer view, for the place you call home.</p>
            <span>ROSWELL · GEORGIA</span>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
