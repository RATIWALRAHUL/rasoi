export const contactPageContent = {
  hero: {
    headingTop: "Get in Touch",
    headingBottom: "with Jaipur",
    headingEnd: "Rasoi",
    description: "Have a question, feedback or a special request? We'd love to hear from you!",
    image: {
      src: "/images/hero/shahi-paneer-hero.webp",
      width: 1000,
      height: 760,
      alt: "Traditional round bronze bowl of rich saffron Jaipur Rasoi curry garnished with fresh coriander",
    },
  },
  cards: {
    phone: {
      title: "Call Us",
      displayPhone: "+91 98765 43210",
      telHref: "tel:+919876543210",
      hours: "Mon – Sun, 10:00 AM – 11:00 PM",
    },
    email: {
      title: "Email Us",
      address: "hello@jaipurrasoi.com",
      mailtoHref: "mailto:hello@jaipurrasoi.com",
      responseInfo: "We reply within 24 hours",
    },
    visit: {
      title: "Visit Us",
      address: "Jaipur, Rajasthan – 302001",
      mapsHref: "https://maps.google.com/?q=Jaipur,+Rajasthan+302001",
      mapsLabel: "See on Google Maps",
    },
  },
  form: {
    title: "Send Us a Message",
    submitLabel: "Send Message",
  },
  interior: {
    src: "/images/restaurant/interior.webp",
    width: 1200,
    height: 580,
    alt: "Warm lantern-lit Jaipur Rasoi dining room with wooden tables and framed heritage wall photography",
  },
} as const;
