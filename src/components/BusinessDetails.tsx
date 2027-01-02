import { services, site } from "@/content";
import { siteUrl } from "@/lib/site-url";

const business = `${siteUrl}/#business`;

// The email address is left out on purpose, as it is on the page itself.
const details = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": business,
      name: site.name,
      url: siteUrl,
      logo: `${siteUrl}/logo/symbol-color.png`,
      description: site.description,
      slogan: site.tagline.join(" "),
      makesOffer: services.items.map((item) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: item.name, description: item.help },
      })),
    },
    { "@type": "WebSite", "@id": `${siteUrl}/#website`, name: site.name, url: siteUrl, publisher: { "@id": business } },
  ],
};

/** Describes the business to search engines, in the page's own words. Visitors don't see it. */
export function BusinessDetails() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(details).replace(/</g, "\\u003c") }}
    />
  );
}
