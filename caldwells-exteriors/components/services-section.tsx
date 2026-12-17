import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { services } from "@/lib/services";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";

export function ServicesSection() {
  return (
    <section className="section services-section" id="services" aria-labelledby="services-title">
      <div className="container">
        <Reveal>
          <SectionHeading
            eyebrow="A HIGHER STANDARD OF CARE"
            title={<>The Art of a<br className="desktop-break" /> Pristine Exterior.</>}
            description="Thoughtful exterior care designed to restore and enhance the beauty of your home."
          />
        </Reveal>
        <div className="service-grid">
          {services.map((service, index) => (
            <Reveal className={`service-card service-card-${index + 1}`} delay={index * 0.06} key={service.slug}>
              <Link className="service-image-wrap" href={`/services/${service.slug}`} aria-label={`Learn about ${service.name}`}>
                <Image
                  src={service.image}
                  alt={service.imageAlt}
                  fill
                  sizes="(max-width: 700px) 100vw, (max-width: 1000px) 50vw, 33vw"
                  loading="lazy"
                />
                <span className="image-index">0{index + 1}</span>
              </Link>
              <div className="service-card-content">
                <div>
                  <h3>{service.name}</h3>
                  <p>{service.description}</p>
                </div>
                <Link className="text-link" href={`/services/${service.slug}`}>
                  Learn More <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
