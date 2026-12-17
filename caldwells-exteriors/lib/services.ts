export type Service = {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  detail: string;
  image: string;
  imageAlt: string;
};

export const services: Service[] = [
  {
    slug: "exterior-window-cleaning",
    name: "Exterior Window Cleaning",
    shortName: "Exterior windows",
    description:
      "Experience beautifully clear views with meticulous exterior window cleaning that enhances your home's natural light and curb appeal.",
    detail:
      "Bring the outdoors into focus. Careful exterior glass cleaning helps natural light move through your home and gives every view a little more room to breathe.",
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Sunlit contemporary home with expansive, clear windows",
  },
  {
    slug: "interior-window-cleaning",
    name: "Interior Window Cleaning",
    shortName: "Interior windows",
    description:
      "Detailed interior glass cleaning that leaves your windows beautifully clear from every angle.",
    detail:
      "A considered interior clean brings clarity to the rooms you live in every day. Each pane is cared for with a tidy, attentive approach.",
    image:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Elegant living room with tall windows and soft natural light",
  },
  {
    slug: "pressure-washing",
    name: "Pressure Washing",
    shortName: "Pressure washing",
    description:
      "Refresh driveways, patios, walkways, and other appropriate hard surfaces with professional pressure washing.",
    detail:
      "The right approach can renew the hard surfaces around your home. Pressure washing is reserved for suitable materials such as select concrete and masonry.",
    image:
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Stone terrace and clean architectural exterior",
  },
  {
    slug: "soft-washing",
    name: "Soft Washing",
    shortName: "Soft washing",
    description:
      "Gently remove exterior buildup from siding and suitable delicate surfaces using low-pressure cleaning techniques.",
    detail:
      "For appropriate siding and delicate exterior materials, a low-pressure process can lift surface buildup without relying on force. Methods are selected for the surface being cleaned.",
    image:
      "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Refined white home exterior framed by lush greenery",
  },
  {
    slug: "roof-cleaning",
    name: "Roof Cleaning",
    shortName: "Roof cleaning",
    description:
      "Restore your roof's appearance with specialized cleaning methods suited to its materials.",
    detail:
      "A roof deserves a material-conscious approach. Cleaning methods are chosen to suit the roof surface; high-pressure washing is not used on roofs.",
    image:
      "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Large home with a carefully maintained roof and exterior",
  },
];

export function getService(slug: string) {
  return services.find((service) => service.slug === slug);
}
