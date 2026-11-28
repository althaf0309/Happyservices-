/** Which services each district offers, as used by the booking form and the service finder. */

export interface BookingDistrict {
  slug: string;
  name: string;
  towns: { slug: string; name: string }[];
  /** Slugs of the services offered in this district. */
  services: string[];
}

/** "Plumbing isn't available in Thrissur…" when the chosen service isn't offered in the town's district. */
export function unavailableMessage(
  services: { slug: string; name: string }[],
  districts: BookingDistrict[],
  service: string,
  town: string,
): string | undefined {
  const district = districts.find((d) => d.towns.some((t) => t.slug === town));
  if (!district || !service || district.services.includes(service)) return undefined;
  const name = services.find((s) => s.slug === service)?.name ?? 'This service';
  return `${name} isn't available in ${district.name}. Choose another service, or call or WhatsApp us to check.`;
}
