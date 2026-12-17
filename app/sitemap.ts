import { caseStudies } from "@/lib/data"
import { MetadataRoute } from "next"

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...["contact", ...caseStudies.map(({ slug }) => "work/" + slug)].map(
      (path) => ({
        url: "https://novaintlabs.com/" + path,
      })
    ),
    {
      url: "https://novaintlabs.com",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: "https://novaintlabs.com/work",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: "https://novaintlabs.com/solutions",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: "https://novaintlabs.com/about",
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.5,
    },
  ]
}
