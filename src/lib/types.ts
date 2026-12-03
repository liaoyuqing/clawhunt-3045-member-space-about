export interface TimelineNode {
  year: string;
  title: string;
  description: string;
}

export interface ValueCard {
  keyword: string;
  title: string;
  body: string;
}

export interface PartnerLogo {
  slug: string;
  name: string;
  logo: string;
  href: string | null;
}

export interface AboutContent {
  brandStoryHtml: string;
  timeline: TimelineNode[];
  values: ValueCard[];
  partners: PartnerLogo[];
}
