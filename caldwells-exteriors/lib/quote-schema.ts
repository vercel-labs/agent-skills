import { z } from "zod";

const propertyTypes = [
  "Single-family home",
  "Townhome",
  "Condominium",
  "Other",
] as const;

const serviceSlugs = [
  "exterior-window-cleaning",
  "interior-window-cleaning",
  "pressure-washing",
  "soft-washing",
  "roof-cleaning",
] as const;

export const quoteSchema = z.object({
  fullName: z.string().trim().min(2).max(100).refine((value) => !/[\u0000-\u001f\u007f]/.test(value)),
  phone: z.string().trim().regex(/^[+()\d.\-\s]{7,30}$/),
  email: z.string().trim().email().max(254).refine((value) => !/[\u0000-\u001f\u007f]/.test(value)),
  address: z.string().trim().min(5).max(200).refine((value) => !/[\u0000-\u001f\u007f]/.test(value)),
  propertyType: z.enum(propertyTypes),
  services: z.array(z.enum(serviceSlugs)).min(1).max(serviceSlugs.length).refine((value) => new Set(value).size === value.length),
  details: z.string().trim().max(2000).optional().default(""),
  turnstileToken: z.string().min(1).max(2048),
  website: z.string().max(0).optional().default(""),
});

export type QuoteRequest = z.infer<typeof quoteSchema>;

export const propertyTypeOptions = propertyTypes;
