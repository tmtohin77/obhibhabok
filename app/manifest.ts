import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Obhibhabok",
    short_name: "Obhibhabok",
    description: "Madrasah Guardian Notification App",
    start_url: "/",
    display: "standalone",
    background_color: "#ecfdf5",
    theme_color: "#047857",
  };
}
