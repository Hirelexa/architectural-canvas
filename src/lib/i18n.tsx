import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type Language = "ENG" | "ESP" | "FRA" | "PORT" | "CAT";

interface LanguageContextProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, defaultValue?: string) => string;
}

const TRANSLATIONS: Record<Language, Record<string, string>> = {
  ENG: {
    // Navigation
    "nav.contact": "CONTACT",
    "nav.about": "ABOUT US",
    "nav.events": "EVENTS",
    "nav.tours": "TOURS",
    "nav.destinations": "DESTINATIONS",
    "nav.blog": "BLOG",
    "nav.newsletter": "NEWSLETTER ·",
    "nav.reviews": "REVIEWS ·",
    "nav.csr": "CSR ·",
    "tours.tailor_made_badge": "TAILOR MADE TOURS",
    "tours.tailor_made_desc":
      "Every project, group, and journey is unique. Share your interests, objectives, or the purpose of your visit, and we'll create a bespoke architecture or design tour with one of our expert local architects. Each itinerary is tailored to your goals, helping you make the most of your time.",
    "tours.packages_badge": "TOUR CATALOGUE",
    "tours.packages_desc":
      "Our standard architecture tours feature carefully designed itineraries with fixed routes and durations, offering an ideal introduction to each destination's architectural highlights. Led by expert local architects, tours typically last 4 or 8 hours, with the option to combine itineraries into multi-day programmes.",
    "tours.workshops_badge": "WORKSHOPS",
    "tours.workshops_desc":
      "Our architecture workshops are designed for students, professionals, and anyone interested in architecture and design. Combining hands-on activities with expert guidance, they explore the principles of architecture while encouraging creativity, critical thinking, and a deeper understanding of the buildings, spaces, and cities participants visit.",
    "tours.talks_badge": "ARCHITECTURE TALKS",
    "tours.talks_desc":
      "Enhance your architecture, urbanism, or design trip with an exclusive talk by a local architect, designer, or industry expert. Tailored to your group's interests and held in unique venues, these sessions offer valuable insights that enrich your experience. Simultaneous interpretation and translation can also be arranged when required.",
    "tours.page_title": "Guided architecture tours in cities",
    "tours.page_intro":
      "A worldwide catalogue of architect-led routes: contemporary icons, modernist heritage, urbanist walks and design-focused itineraries.",
    "tours.latest_news": "Latest tour news",
    "tours.duration": "Duration",
    "tours.group_size": "Group size",
    "tours.customizable": "Customizable",
    "tours.languages_available": "Languages Available",
    "tours.tour_highlights": "Tour Highlights",
    "tours.description": "Description",
    "tours.book_this_tour": "Book This Tour",
    "tours.request_tour_email": "Request Tour By Email",
    "tours.loading_details": "Loading tour details...",
    "tours.not_found": "Tour not found",
    "tours.back_to_tours": "Back to tours",
    "tours.exclusive_title": "Exclusive and Private Architecture Tours",
    "tours.exclusive_p1":
      "Our tours with architects are private and customized for each client. We do not offer programmed tours.",
    "tours.exclusive_p2":
      "The proposed itineraries are ideas for routes in each city; we will personalize everything according to your preferences and interests.",
    "tours.exclusive_p3":
      "We kindly ask for advance notice, as we're unable to accommodate last-minute requests. This allows us to plan carefully and deliver the best possible experience.",
    "tours.exclusive_p4":
      "Contact us to request a quote for your individual tour or for your group.",
    "common.yes": "Yes",
    "common.no": "No",
    "common.day": "Day",
    "common.days": "Days",
    "common.hours": "Hours",
    "blog.title": "BLOG ·",
    "blog.intro":
      "Explore architecture, design, cities, and travel through expert articles, inspiring stories, and unique perspectives from around the world.",
    "blog.read_article": "Read article",

    // UI Common
    choose_language: "Choose your language",
    all_rights_reserved: "All rights reserved",
    default_marquee:
      "PLAN YOUR YEAR OF ARCHITECTURE TOURS · BOOK YOUR SPOT NOW · START DISCOVERING ·",
    home_marquee:
      "TRAVEL AGENCY EXPERT IN ARCHITECTURAL TOURS · CURATED BY ARCHITECTS · ARCHITECTURAL, URBANISM AND DESIGN FOCUS · TRAVEL : LIVE THE ARCHITECTURE ·",
    read_more: "Read more",
    contact_us: "Contact us",
    send_message: "Send message",
    clear: "Clear",
    city: "city",
    cities: "cities",
    found: "found",
    "breadcrumbs.home": "Home",
    "breadcrumbs.back": "Back",
    "breadcrumbs.other_tours_in": "Other tours in",
    "breadcrumbs.see_all_city": "See all tours in",
    "breadcrumbs.more_tours": "More architecture tours",
    "breadcrumbs.no_other_tours_city": "No other tours currently scheduled in this city. Explore other architecture destinations below.",
    "nav.legal_note": "LEGAL NOTICE",
    "nav.architecture_trips": "ARCHITECTURE TRIPS",

    // Homepage
    "hero.typography": "TYPOGRAPHIE:\nTT INTERPHASES\nMONO",
    "guides.description":
      "Our guides are professionals in the field of construction: urbanists, architects, landscapers, engineers… All residents of the cities of our tours and trips. Don't miss the opportunity to live this unique experience where you will enjoy the experience and professionalism of our guides.",
    events: "Events",
    tours: "Tours",

    // Destinations Page
    "destinations.title": "Architectural cities, curated by architects",
    "destinations.intro":
      "A living index of cities where our architect-guides run tours: canonical modernist landmarks, contemporary icons and hidden urbanist gems across 90+ destinations worldwide.",
    "destinations.search_placeholder": "Search cities...",
    "destinations.all_regions": "All regions",
    "destinations.select_country": "Select Country",
    "destinations.no_matches": "No cities match your search",
    "destinations.no_matches_tip": "Try a different city name or clear the country filter.",

    // About Page
    "about.eyebrow": "· About Us",
    "about.title": "A travel agency curated by architects",
    "about.intro":
      "Artchitectours is the world's reference travel, tours and events agency related to architecture and urban planning worldwide. Our guides are practising architects, urbanists, landscapers and engineers — residents of the cities they show.",
    "stats.collaborators": "Collaborators",
    "stats.cities": "Cities",
    "stats.countries": "Countries",
    "stats.persons_per_year": "Persons per year",
    "stats.clients": "Clients",
    "about.heading":
      "Artchitectours is the world’s reference travel, tours and events agency related to architecture and urban planning worldwide.",
    "about.p1":
      "We began in 2005 doing guided visits with architects in Barcelona and since then our vocation has been to expand ourselves covering new countries and cities of all the world with our services on guided tours done by architects, events designed by architects and trips focused in architecture.",
    "about.p2":
      "Our team formed by local collaborator architects around the world work to spread architecture, urbanism and design through their passion and knowledge.",
    "about.p3":
      "We are a global travel and event agency that gives services to agents related to the construction sector (universities, closed corporations, public organisms), as well as the incentive, tourism and convention sector worldwide.",
    "about.p4":
      "Our clients come from different countries spread around the world and travelling to other countries in the earth.",
    "about.p5_part1":
      "Our headquarters are in Barcelona (Spain), from where our architect’s team will design and prepare your tailor-made journey or event, as well as choose the most suitable architects for your ",
    "about.p5_part2": " focused in architecture, depending on your group or destination.",
    "about.p6_part1":
      "If you wish to have more information about Artchitectours, please do not hesitate to contact us at ",
    "about.p6_part2": ".",
    "about.mission_title": "· Our mission",
    "about.mission_desc":
      "Make architecture travel meaningful. Every route is built with the same criteria a practising architect would apply on their own trip — with the logistics, access and local relationships of a full travel agency.",
    "about.keep_updated": "Keep Updated",
    "about.newsletter_title": "· Newsletter Subscription",
    "about.newsletter_desc": "Subscribe to our Newsletter to receive our last news and updates",

    // Contact Page
    "contact.eyebrow": "· Contact",
    "contact.title": "Tell us your architectural tour idea",
    "contact.intro":
      "We reply within 48 hours. Send us the city, the group and the dates — our architect team will come back with a proposal.",
    "contact.reach_us": "Reach us",
    "contact.mail": "Mail",
    "contact.mail_response": "Response within 24/48 hours (Mon–Fri)",
    "contact.skype": "Skype",
    "contact.call_center": "Call center",
    "contact.business_hours": "Business hours",
    "contact.business_hours_details": "Mon–Fri · 09:30–18:00 (CET)",

    // Form fields & messages
    "form.label.name": "Name",
    "form.label.firstName": "First name",
    "form.label.lastName": "Last name",
    "form.label.email": "Email",
    "form.label.city": "City",
    "form.label.group": "Group size",
    "form.label.date": "Preferred date",
    "form.label.select_date": "Select date...",
    "form.label.clear_date": "Clear date",
    "form.label.message": "Your architectural tour idea & message",
    "form.label.language": "Preferred Language",
    "form.placeholder.language": "Choose language",
    "form.label.phone": "Phone number",
    "form.label.phone_country": "Country code",
    "form.label.destination": "Country",
    "form.label.country": "Country",
    "form.label.select_country": "Select a country",
    "form.label.groupSize": "Group size",
    "form.label.inquiryType": "Inquiry type",
    "form.label.newsletter": "Newsletter",
    "form.label.duration": "Duration (hours / days)",
    "form.label.interests": "Interests (contemporary, modernism, urbanism, landscape, interiors…)",
    "form.label.package": "Package (4h / 8h / 2d / 3d)",
    "form.label.preferred_date": "Preferred date",
    "form.label.anything_else": "Anything else?",
    "form.status.success": "Enquiry received! We will reply within 24–48h.",
    "form.status.success_title": "Enquiry Sent Successfully",
    "form.status.success_email_sent": "A confirmation email with a copy of your enquiry has been sent to",
    "form.status.reply_time_detailed": "Our architect team will review your enquiry and get back to you with a personalized proposal within 24 to 48 hours.",
    "form.status.send_another": "Send another enquiry",
    "form.status.submitting": "Sending your message...",
    "form.status.reply_time": "We reply within 24–48 hours.",
    "form.status.news_success": "Thank you for subscribing!",
    "form.status.news_success_details":
      "We have received your subscription request. You are now signed up to receive our newsletter and updates.",
    "form.label.subscribe_newsletter": "Yes, I would like to receive the Artchitectours newsletter",
    "form.label.consent_prefix": "I have read and accept the",
    "form.label.consent_legal_link": "Legal Notice & Privacy Policy",
    "form.label.consent_suffix": "and consent to the processing of my personal data for managing my enquiry.",
    "form.label.consent_required": "Please accept the legal notice and privacy policy to submit.",
    "form.label.recaptcha_required": "Please complete the reCAPTCHA verification.",
    "form.legal.disclaimer": "Controller: Artchitectours Travel S.L. Purpose: Respond to your enquiry and manage requested tour proposals. Lawfulness: User consent. Recipients: Data will not be transferred to third parties without legal obligation. Rights: You may exercise your rights of access, rectification and erasure at info@artchitectours.com.",
    "form.label.no": "No",
    "form.placeholder.destination_eg": "e.g. Spain, France, Japan",
    "form.placeholder.inquiry_choose": "Choose one option",
    "form.label.inquiry_news": "Newsletter Subscription",
    "form.label.inquiry_package": "Tour Catalogue",
    "form.label.inquiry_tailor": "Tailor Made Tour",
    "form.label.inquiry_workshop": "Architecture Workshop",
    "form.label.inquiry_talk": "Architecture Talk",
    "form.label.inquiry_other": "Other",
    "form.label.send_subscription": "Send Subscription",

    // Events Page
    "events.eyebrow": "· Events",
    "events.title": "Architecture events, congresses & delegations",
    "events.intro":
      "We are an events agency formed by architects, specialised in construction, architecture, urbanism and design. We coordinate the architectural side of your event end-to-end: venue, thematic routes, speakers and guide-architects.",
    "events.how_we_work": "How we work",
    "events.planning_title": "Planning a congress or a delegation?",
    "events.talk_team": "Talk to our events team",
    "events.reference_images": "Reference Images",
    "events.close": "Close",
    "events.request_category": "Request this category",

    // Static Tours Sub-Pages
    "tours.popular": "Recommended Tours",
    "badge.new": "NEW",
    "tours.tour": "tour",
    "tours.tours": "tours",
    "tours.search_placeholder": "Search by tour name or destination...",
    "tours.languages_available": "Languages Available",
    "tours.no_search_results": "No tours match your search.",
    "tours.featured_itineraries": "Featured Itineraries",

    // Talks Page
    "talks.title": "ARCHITECTURE TALKS",
    "talks.p1":
      "Do you want to add a high added value component to your architecture, urbanism or design trip or guided tour?",
    "talks.p2":
      "Our team will search in our local network in order to select the best professional of the construction or design sector with guarantees of bringing a high added value to the group during their activities through a professional presentation.",
    "talks.p3":
      "Presentations about concrete topics suggested by our clients or suggested by Artchitectours, done in singular places.",
    "talks.p4":
      "An introductory presentation or talk by an architecture or design professional at the beginning of the activities will focus the group in the desired topic, give key instructions and will help to bring out the best of your architecture guided visit.",
    "talks.p5":
      "We offer simultaneous translation service, interpretation, etc. In order not to have to renounce to the the best speaker because of language problems.",
    "talks.advise": "and we will advise you.",

    // Trips Page
    "trips.eyebrow": "· Architecture Trips",
    "trips.title": "Multi-day architecture trips led by architects",
    "trips.intro":
      "From our headquarters in Barcelona, our architects design your travel programme in Spanish, English, French, Portuguese, German or Catalan. As experts in destinations, routes and architecture trips, a lot of our routes, itineraries and buildings are not part of the usual touristic circuit.",
    "trips.section_title": "Programmed & tailor-made architecture trips",
    "trips.section_desc":
      "Trips include curated visits to signature buildings, meetings with local studios where possible, transfers, hand-picked hotels with an architectural point of view, and a full-time architect-guide.",
    "trips.plan_button": "Plan a trip",
    "trips.tailor_button": "Tailor made",
    "trips.tag": "Artchitectours Travel",

    // Workshops Page
    "workshops.title": "ARCHITECTURE WORKSHOPS",
    "workshops.p1":
      "Educational architecture workshops for students or for the general public to learn the basic fundamentals of architecture and capture the architectonic focus of each building or activity.",
    "workshops.p2":
      "The workshops are very useful as an incentive, motivating teamwork, making people think and collaborate in a manual and intellectual activity can be very positive and make groups come together.",
    "workshops.p3":
      "Architecture and design are part of our daily life, so participants will remember our workshops in architecture and design for a long time.",
    "workshops.p4":
      "Architecture workshops and workshops for students, we design your workshop in architecture and desin local universities, from a mini one of 4 hours until courses of 2-3 days. These workshops put the students in contact with local ones, they provide a training plus needed into de journey and, in some cases, can be valid as study credit in their home university.",
    "workshops.advise": "and we will inform you.",

    // Tailor Made Page
    "tailor.title": "TAILOR MADE TOURS",
    "tailor.p1":
      "Explain us the idea or objective you want to obtain doing the guided tour with our architect guide depending on the city where you are travelling and we will create tailor made tours depending on the available time for the architecture or design guided tour.",
    "tailor.p2":
      "In case of being interested, we can arrange interior visits in public or private buildings in which someone travelling on their own could not be able to visit without Artchitectours’ help.",
    "tailor.p3":
      "Our architecture tailor made tours and design guided visits are carefully planned in order to adapt to each group in particular: from the appropriate architecture guide assignment until the rest breaks, the type of transportation, etc.",
    "tailor.p4":
      "As a travel agency we offer restaurants, transportation, tickets, extras, hotels... to make of your guided visit a complete experience for the senses.",
    "tailor.competition_title": "Support to architecture competitions",
    "tailor.competition_p":
      "In case of planning an architecture competition, a good idea is to explore and study the field and the relevant topics involved during the preparatory works. Contact us and we will support you.",
    "tailor.form_title": "Design my tailor made tour",
    "tailor.submit": "Request proposal",

    // Packages Page
    "packages.heading": "TOUR CATALOGUE",
    "packages.eyebrow": "· Tour Catalogue",
    "packages.title": "4-hour, 8-hour, 2-day and 3-day architecture tours",
    "packages.intro":
      "Our standard architecture tour catalogue features carefully designed itineraries with fixed routes and durations — usually 4 or 8 hours, but by connecting different tours they can extend to two or three days. Let our architects advise you on how to take the most advantage of your guided visit in every city.",
    "packages.example_tour": "Example tour: view a full itinerary",
    "packages.form_title": "Book a tour from catalogue",
    "packages.submit": "Request catalogue tour",

    // Reviews Page
    "reviews.eyebrow": "· Reviews",
    "reviews.title": "What our travellers say",
    "reviews.intro": "A selection of recent reviews from our architecture tours around the world.",

    // Newsletter Page
    "newsletter.eyebrow": "· Newsletter",
    "newsletter.title": "Subscribe to our Newsletter",
    "newsletter.intro": "Subscribe to our Newsletter to receive our last news and updates",

    // Footer More Info
    "footer.more_info": "More Info",
    "footer.less_info": "Less Info",
    "footer.legal_note": "Legal Note",
    "footer.hero_eyebrow": "Bespoke Architectural Tours",
    "footer.hero_title": "Planning a group, corporate study, or custom itinerary?",
    "footer.hero_desc":
      "Our practicing architect travel advisors assist with private study trips, university groups, and tailored route planning.",
    "footer.whatsapp_chat": "WhatsApp Chat",
    "footer.inquire_now": "Inquire Now",
    "footer.reviews_verified": "250+ Verified Google Reviews",
    "footer.license_title": "License GC-002148",
    "footer.license_desc": "Official Registered Agency",
    "footer.security_title": "256-Bit SSL Secured",
    "footer.security_desc": "PCI-DSS Level 1 Safe",
    "footer.sustainability_title": "100% Carbon Neutral",
    "footer.sustainability_desc": "Verified Reforestation",
    "footer.col1_title": "Headquarters",
    "footer.col1_desc":
      "Artchitectours is a licensed international travel agency curating specialized architecture tours led by practicing architects worldwide.",
    "footer.col1_hours": "Mon – Fri: 09:30 – 18:00 CET",
    "footer.col2_title": "Curated Tours",
    "footer.all_tours": "All Guided Tours",
    "footer.destinations": "All Destinations",
    "footer.col3_title": "Services & Planning",
    "footer.events": "Architecture Events",
    "footer.trips": "Architecture Study Trips",
    "footer.col4_title": "Global Standards",
    "footer.unicef_title": "UNICEF Corporate Partner",
    "footer.unicef_desc":
      "Supporting child welfare and sustainable educational travel initiatives internationally.",
    "footer.guides_title": "Licensed Architect Guides",
    "footer.guides_desc":
      "Every tour curated and led exclusively by practicing local architects in each city.",
    "footer.payment_title": "Payment & Invoicing",
    "footer.payment_desc":
      "Credit cards, PayPal, bank transfers, and corporate invoicing available.",
    "footer.accepted_payments": "Accepted Payments:",
    "footer.follow_us": "Follow Us:",

    // Events
    "events.title": "Architecture Events & Congress Support",
    "events.intro_p1": "We organize professional architecture events — congresses, thematic routes, guided visits and talks — tailored to your organization.",
    "events.intro_p2": "Our architect-guides handle speakers, itineraries, services and catering so you can focus on your event's goals.",
    "events.gallery_eyebrow": "· EVENT GALLERY",
    "events.gallery_heading": "From our congresses & architecture events",
    "events.select_timeline": "Select a timeline node to view details",

    // CSR
    "csr.eyebrow": "CSR",
    "csr.title": "Corporate Social Responsibility",
    "csr.intro": "We recognize the profound impact of travel and architecture on local communities and the environment.",
    "csr.initiatives_title": "Our CSR Initiatives",
    "csr.unicef_tab_title": "UNICEF · Pymes Amigas",
    "csr.unicef_partner_since": "Partner since 2021",
    "csr.co2_tab_title": "CO2 Offset · Sustainability",
    "csr.co2_tab_subtitle": "Offsetting travel emissions",
    "csr.unicef_p1": "Since 2021, Artchitectours has been part of UNICEF's Pymes Amigas program — an initiative designed for small and medium-sized enterprises, professional associations and other private-sector groups committed to childhood and sustainable development. We contribute an annual donation to UNICEF Spain's \"Multiplica por la Infancia\" scheme, which pools many small collaborations to multiply their impact.",
    "csr.unicef_p2": "Multiplica entities donate to Escuelas para África (Schools for Africa), an initiative founded in 2004 with the Nelson Mandela Foundation and the Peter Krämer Foundation to build child-friendly schools — safe spaces that pair education with access to water, healthcare, food and sanitation.",
    "csr.unicef_stat1_label": "Children reached since 2005",
    "csr.unicef_stat2_label": "African countries, with a focus on children with disabilities",
    "csr.unicef_caption": "The CEO of Artchitectours, Mr. Jordi Puig, with the Member of the Board of Trustees of UNICEF Spanish Committee, Mrs. Anna Folch.",
    "csr.co2_p1": "Our commitment to the environment is a priority that guides all our actions. Through our partnership with Sustainable Travel International (STI) — an organization that has connected travelers and businesses with verified carbon-offset projects since 2002 — we offset 100% of the CO₂ emissions generated by our trips, investing in audited international projects that protect vulnerable ecosystems and promote renewable energy.",
    "csr.table_trip": "Trip",
    "csr.table_days": "Days",
    "csr.table_offset": "CO₂ Offset",
    "csr.co2_projects_title": "Projects we help support",

    // Homepage
    "home.hero_title": "Discover Cities\nThrough Architecture",
    "home.hero_subtitle": "Private architecture tours, events, talks and workshops led by local architects.",
    "home.destinations_title": "Architecture Tours in the World's Most Design-Forward Cities",
    "home.destinations_intro": "Every itinerary is built around buildings, not sightseeing checklists. Our architecture tours are guided by local architects who know each city's design history, current projects, and the studios worth visiting — from Copenhagen's modernist housing to Tokyo's experimental residential architecture.",
    "home.services_title": "Guided Architecture Tours, Events & Corporate Trips",
    "home.services_intro": "Whether you're traveling solo, planning a study trip for your team, or organizing a congress, we design architecture-focused travel around your group's interests — public tours, private events, and fully managed corporate trips.",
    "home.events_talks_title": "Architecture Events & Guided Talks",
    "home.study_trips_title": "Corporate Study Trips",
    "home.study_trips_desc": "Organize your study trip to update your team or as an incentive for your clients or suppliers. We adapt the contents according to the interests of your company or institution. Delegate the success of your trips to our professionals and get the best possible performance to your budget.",
    "home.congresses_title": "Congresses & Group Trips",
    "home.congresses_desc": "As experts in architecture we will find the best location for your congress, hotels with an interest in design and architecture, the thematic activities best suited to your target or group, the best speakers, routes, guide-architects, services and caterings.",
    "home.stories_title": "Traveler Reviews, Instagram & Architecture Stories",
    "home.stories_intro": "See what past travelers say about touring with local architects, follow along on Instagram, and read our latest architecture and travel stories from cities around the world.",
    "home.faq_title": "Frequently Asked Questions",
    "home.instagram": "Instagram",
    "nav.trips": "Trips",

    "faq.q1": "What is an architecture tour?",
    "faq.a1": "An architecture tour is a guided visit focused on a city's buildings, urban design, and architectural history, led by a professional local architect.",
    "faq.q2": "Who leads Artchitectours tours?",
    "faq.a2": "Our tours are led by local architects, urban planners, professors, designers, and other architecture professionals who live and work in the city you are visiting.",
    "faq.q3": "Who can join an architecture tour?",
    "faq.a3": "Our architecture tours are open to anyone with an interest in architecture, design, urbanism, and the built environment. No professional background or previous knowledge is required.",
    "faq.q4": "Which cities do you offer architecture tours in?",
    "faq.a4": "We run architecture tours in design-forward cities worldwide with new destinations added regularly. Check our list of destinations for more information.",
    "faq.q5": "Do you offer scheduled tours?",
    "faq.a5": "No. All our tours are private and customized to each client’s interests, schedule, and level of knowledge. We can tailor the itinerary around specific architects, buildings, neighbourhoods, themes, or architectural periods, creating a unique experience for each group.",
    "faq.q6": "How do I book an architecture tour?",
    "faq.a6": "Browse our tours page to see current itineraries or contact us directly to plan a custom architecture trip for your group.",
    "faq.q7": "Why choose an architecture tour?",
    "faq.a7": "An architecture tour offers a different way to discover and understand a city through its buildings, spaces, history, and urban development. Rather than simply visiting landmarks, you gain insight into the ideas, people, and stories behind the places you see.",
    "faq.q8": "What languages are your architecture tours available in?",
    "faq.a8": "The languages available depend on the destination and the availability of our local guides.\n\nWe offer tours in different languages depending on the city. If you have a specific language request, feel free to contact us and we’ll do our best to accommodate it.",
  },
  ESP: {
    // Navigation
    "nav.contact": "CONTACTO",
    "nav.about": "SOBRE NOSOTROS",
    "nav.events": "EVENTOS",
    "nav.tours": "TOURS",
    "nav.destinations": "DESTINOS",
    "nav.blog": "BLOG",
    "nav.newsletter": "NEWSLETTER ·",
    "nav.reviews": "OPINIONES ·",
    "nav.csr": "RSC ·",
    "tours.tailor_made_badge": "TOURS A MEDIDA",
    "tours.tailor_made_desc":
      "Cada proyecto, grupo y viaje es único. Cuéntanos tus intereses, objetivos o el propósito de tu visita y crearemos un tour de arquitectura o diseño a medida con uno de nuestros arquitectos locales expertos. Cada itinerario se adapta a tus metas para ayudarte a aprovechar al máximo tu tiempo.",
    "tours.packages_badge": "CATÁLOGO DE TOURS",
    "tours.packages_desc":
      "Nuestros tours de arquitectura estándar cuentan con itinerarios cuidadosamente diseñados con rutas y duraciones fijas, ofreciendo una introducción ideal a lo más destacado de cada destino. Dirigidos por arquitectos locales expertos, los tours suelen durar 4 u 8 horas, con la opción de combinar itinerarios en programas de varios días.",
    "tours.workshops_badge": "TALLERES",
    "tours.workshops_desc":
      "Nuestros talleres de arquitectura están diseñados para estudiantes, profesionales y cualquier persona interesada en la arquitectura y el diseño. Combinando actividades prácticas con orientación experta, exploran los principios de la arquitectura mientras fomentan la creatividad, el pensamiento crítico y una comprensión más profunda de los edificios, espacios y ciudades que visitan los participantes.",
    "tours.talks_badge": "CHARLAS DE ARQUITECTURA",
    "tours.talks_desc":
      "Mejora tu viaje de arquitectura, urbanismo o diseño con una charla exclusiva de un arquitecto, diseñador o experto local de la industria. Adaptadas a los intereses de tu grupo y realizadas en lugares singulares, estas sesiones ofrecen información valiosa que enriquece tu experiencia. También se puede organizar interpretación y traducción simultánea si es necesario.",
    "tours.page_title": "Tours de arquitectura guiados en más de 90 ciudades",
    "tours.page_intro":
      "Un catálogo mundial de rutas dirigidas por arquitectos: iconos contemporáneos, patrimonio modernista, paseos urbanos e itinerarios centrados en el diseño.",
    "tours.latest_news": "Últimas noticias de tours",
    "tours.duration": "Duración",
    "tours.group_size": "Tamaño del grupo",
    "tours.customizable": "Personalizable",
    "tours.languages_available": "Idiomas disponibles",
    "tours.tour_highlights": "Puntos destacados del tour",
    "tours.description": "Descripción",
    "tours.book_this_tour": "Reservar este tour",
    "tours.request_tour_email": "Solicitar tour por correo",
    "tours.loading_details": "Cargando detalles del tour...",
    "tours.not_found": "Tour no encontrado",
    "tours.back_to_tours": "Volver a los tours",
    "tours.exclusive_title": "Tours de arquitectura exclusivos y privados",
    "tours.exclusive_p1":
      "Nuestros tours con arquitectos son privados y personalizados para cada cliente. No ofrecemos tours programados.",
    "tours.exclusive_p2":
      "Los itinerarios propuestos son ideas de rutas en cada ciudad; personalizaremos todo según sus preferencias e intereses.",
    "tours.exclusive_p3":
      "Le rogamos que nos avise con antelación, ya que no podemos atender solicitudes de última hora. Esto nos permite planificar cuidadosamente y ofrecer la mejor experiencia posible.",
    "tours.exclusive_p4":
      "Contáctenos para solicitar un presupuesto para su tour individual o para su grupo.",
    "common.yes": "Sí",
    "common.no": "No",
    "common.day": "Día",
    "common.days": "Días",
    "common.hours": "Horas",
    "blog.title": "BLOG ·",
    "blog.intro":
      "Explora la arquitectura, el diseño, las ciudades y los viajes a través de artículos de expertos, historias inspiradoras y perspectivas únicas de todo el mundo.",
    "blog.read_article": "Leer artículo",

    // UI Common
    choose_language: "Elige tu idioma",
    all_rights_reserved: "Todos los derechos reservados",
    default_marquee:
      "PLANIFICA TU AÑO DE TOURS DE ARQUITETURA · RESERVA TU PLAZA AHORA · EMPIEZA A DESCUBRIR ·",
    home_marquee:
      "AGENCIA DE VIAJES EXPERTA EN TOURS DE ARQUITECTURA · COMISARIADA POR ARQUITECTOS · ENFOQUE EN ARQUITECTURA, URBANISMO Y DISEÑO · VIAJA : VIVE LA ARQUITECTURA ·",
    read_more: "Leer más",
    contact_us: "Contáctenos",
    send_message: "Enviar mensaje",
    clear: "Limpiar",
    city: "ciudad",
    cities: "ciudades",
    found: "encontradas",
    "breadcrumbs.home": "Inicio",
    "breadcrumbs.back": "Volver",
    "breadcrumbs.other_tours_in": "Otros tours en",
    "breadcrumbs.see_all_city": "Ver todos los tours en",
    "breadcrumbs.more_tours": "Más tours de arquitectura",
    "breadcrumbs.no_other_tours_city": "No hay otros tours programados actualmente en esta ciudad. Explora otros destinos de arquitectura a continuación.",
    "nav.legal_note": "AVISO LEGAL",
    "nav.architecture_trips": "VIAJES DE ARQUITECTURA",

    // Homepage
    "hero.typography": "TIPOGRAFÍA:\nTT INTERPHASES\nMONO",
    "guides.description":
      "Nuestros guías son profesionales del sector de la construcción: urbanistas, arquitectos, paisajistas, ingenieros… Todos ellos residentes en las ciudades de nuestros tours y viajes. No pierda la oportunidad de vivir esta experiencia única donde disfrutará de la experiencia y profesionalidad de nuestros guías.",
    events: "Eventos",
    tours: "Tours",

    // Destinations Page
    "destinations.title": "Ciudades arquitectónicas, comisionadas por arquitectos",
    "destinations.intro":
      "Un índice vivo de ciudades donde nuestros arquitectos-guías realizan tours: hitos modernistas canónicos, iconos contemporáneos y joyas urbanas ocultas en más de 90 destinos en todo el mundo.",
    "destinations.search_placeholder": "Buscar ciudades...",
    "destinations.all_regions": "Todas las regiones",
    "destinations.select_country": "Seleccionar país",
    "destinations.no_matches": "Ninguna ciudad coincide con su búsqueda",
    "destinations.no_matches_tip": "Pruebe con otro nombre de ciudad o borre el filtro de país.",

    // About Page
    "about.eyebrow": "· Sobre Nosotros",
    "about.title": "Una agencia de viajes comisariada por arquitectos",
    "about.intro":
      "Artchitectours es la agencia de viajes, tours y eventos de referencia mundial relacionados con la arquitectura y el urbanismo en todo el mundo. Nuestros guías son arquitectos en ejercicio, urbanistas, paisajistas e ingenieros, residentes de las ciudades que muestran.",
    "stats.collaborators": "Colaboradores",
    "stats.cities": "Ciudades",
    "stats.countries": "Países",
    "stats.persons_per_year": "Personas por año",
    "stats.clients": "Clientes",
    "about.heading":
      "Artchitectours es la agencia de viajes, tours y eventos de referencia mundial relacionada con la arquitectura y el urbanismo en todo el mundo.",
    "about.p1":
      "Empezamos en 2005 realizando visitas guiadas con arquitectos en Barcelona y desde entonces nuestra vocación ha sido expandirnos cubriendo nuevos países y ciudades de todo el mundo con nuestros servicios de visitas guiadas realizadas por arquitectos, eventos diseñados por arquitectos y viajes enfocados en la arquitectura.",
    "about.p2":
      "Nuestro equipo formado por arquitectos colaboradores locales de todo el mundo trabaja para difundir la arquitectura, el urbanismo y el diseño a través de su pasión y conocimiento.",
    "about.p3":
      "Somos una agencia global de viajes y eventos que presta servicios a agentes relacionados con el sector de la construcción (universidades, empresas cerradas, organismos públicos), así como al sector de incentivos, turismo y convenciones en todo el mundo.",
    "about.p4":
      "Nuestros clientes provienen de diferentes países repartidos por todo el mundo y viajan a otros países de la tierra.",
    "about.p5_part1":
      "Nuestra sede central está en Barcelona (España), desde donde nuestro equipo de arquitectos diseñará y preparará su viaje o evento a medida, además de elegir los arquitectos más adecuados para su ",
    "about.p5_part2": " enfocado en la arquitectura, dependiendo de su grupo o destino.",
    "about.p6_part1":
      "Si desea tener más información sobre Artchitectours, no dude en contactarnos en ",
    "about.p6_part2": ".",
    "about.mission_title": "· Nuestra misión",
    "about.mission_desc":
      "Hacer que los viajes de arquitectura tengan sentido. Cada ruta está construida con el mismo criterio que un arquitecto en ejercicio aplicaría en su propio viaje, con la logística, el acceso y las relaciones locales de una agencia de viajes completa.",
    "about.keep_updated": "Mantenerse actualizado",
    "about.newsletter_title": "· Suscripción a la Newsletter",
    "about.newsletter_desc":
      "Suscríbase a nuestra newsletter para recibir nuestras últimas noticias y actualizaciones",

    // Contact Page
    "contact.eyebrow": "· Contacto",
    "contact.title": "Cuéntenos su idea de viaje arquitectónico",
    "contact.intro":
      "Respondemos en menos de 48 horas. Envíanos la ciudad, el grupo y las fechas; nuestro equipo de arquitectos te responderá con una propuesta.",
    "contact.reach_us": "Contáctanos",
    "contact.mail": "Correo",
    "contact.mail_response": "Respuesta en 24/48 horas (Lun-Vie)",
    "contact.skype": "Skype",
    "contact.call_center": "Call center",
    "contact.business_hours": "Horario comercial",
    "contact.business_hours_details": "Lun-Vie · 09:30-18:00 (CET)",

    // Form fields & messages
    "form.label.name": "Nombre",
    "form.label.firstName": "Nombre",
    "form.label.lastName": "Apellidos",
    "form.label.email": "Correo electrónico",
    "form.label.city": "Ciudad",
    "form.label.group": "Tamaño del grupo",
    "form.label.date": "Fecha preferida",
    "form.label.select_date": "Seleccionar fecha...",
    "form.label.clear_date": "Borrar fecha",
    "form.label.message": "Tu idea de tour de arquitectura y mensaje",
    "form.label.language": "Idioma preferido",
    "form.placeholder.language": "Elige idioma",
    "form.label.phone": "Teléfono",
    "form.label.phone_country": "Prefijo",
    "form.label.destination": "País",
    "form.label.country": "País",
    "form.label.select_country": "Selecciona un país",
    "form.label.groupSize": "Tamaño del grupo",
    "form.label.inquiryType": "Tipo de consulta",
    "form.label.newsletter": "Newsletter",
    "form.label.duration": "Duración (horas / días)",
    "form.label.interests":
      "Intereses (contemporáneo, modernismo, urbanismo, paisajismo, interiores…)",
    "form.label.package": "Paquete (4h / 8h / 2d / 3d)",
    "form.label.preferred_date": "Fecha preferida",
    "form.label.anything_else": "¿Algo más?",
    "form.status.success": "Mensaje recibido. Responderemos en 24/48h.",
    "form.status.success_title": "Solicitud Enviada con Éxito",
    "form.status.success_email_sent": "Se ha enviado un correo electrónico de confirmación con la copia de tu solicitud a",
    "form.status.reply_time_detailed": "Nuestro equipo de arquitectos guías revisará tu solicitud y te responderá con una propuesta personalizada en un plazo de 24 a 48 horas.",
    "form.status.send_another": "Enviar otra solicitud",
    "form.status.submitting": "Enviando tu mensaje...",
    "form.status.reply_time": "Respondemos en un plazo de 24 a 48 horas.",
    "form.status.news_success": "¡Gracias por suscribirse!",
    "form.status.news_success_details":
      "Hemos recibido su solicitud de suscripción. Ya está registrado para recibir nuestra newsletter y novedades.",
    "form.label.subscribe_newsletter": "Sí, quiero recibir la newsletter de Artchitectours",
    "form.label.consent_prefix": "He leído y acepto el",
    "form.label.consent_legal_link": "Aviso Legal y Política de Privacidad",
    "form.label.consent_suffix": "y consiento el tratamiento de mis datos personales para la gestión de mi consulta.",
    "form.label.consent_required": "Debes aceptar el aviso legal y la política de privacidad para enviar.",
    "form.label.recaptcha_required": "Por favor, completa la verificación reCAPTCHA.",
    "form.legal.disclaimer": "Responsable del tratamiento: Artchitectours Travel S.L. Finalidad: Atender tu consulta y remitirte información sobre los tours solicitados. Legitimación: Consentimiento del interesado. Destinatarios: No se cederán datos a terceros salvo obligación legal. Derechos: Puedes ejercer tus derechos de acceso, rectificación, supresión y oposición en info@artchitectours.com.",
    "form.label.no": "No",
    "form.placeholder.destination_eg": "ej. España, Francia, Japón",
    "form.placeholder.inquiry_choose": "Selecciona una opción",
    "form.label.inquiry_news": "Suscripción a la Newsletter",
    "form.label.inquiry_package": "Catálogo de tours",
    "form.label.inquiry_tailor": "Tour a medida",
    "form.label.inquiry_workshop": "Taller de arquitectura",
    "form.label.inquiry_talk": "Charla de arquitectura",
    "form.label.inquiry_other": "Otro",
    "form.label.send_subscription": "Enviar suscripción",

    // Events Page
    "events.eyebrow": "· Eventos",
    "events.title": "Eventos de arquitectura, congresos y delegaciones",
    "events.intro":
      "Somos una agencia de eventos formada por arquitectos, especializados en edificación, arquitectura, urbanismo y diseño. Coordinamos el aspecto arquitectónico de su evento de principio a fin: espacio, rutas temáticas, ponentes y arquitectos guía.",
    "events.how_we_work": "Cómo trabajamos",
    "events.planning_title": "¿Planea un congreso o una delegación?",
    "events.talk_team": "Hable con nuestro equipo de eventos",
    "events.reference_images": "Imágenes de referencia",
    "events.close": "Cerrar",
    "events.request_category": "Solicitar esta categoría",

    // Static Tours Sub-Pages
    "tours.popular": "Tours Recomendados",
    "badge.new": "NUEVO",
    "tours.tour": "tour",
    "tours.tours": "tours",
    "tours.search_placeholder": "Buscar por nombre de tour o destino...",
    "tours.languages_available": "Idiomas Disponibles",
    "tours.no_search_results": "No hay tours que coincidan con su búsqueda.",
    "tours.featured_itineraries": "Itinerarios Destacados",

    // Talks Page
    "talks.title": "CHARLAS DE ARQUITECTURA",
    "talks.p1":
      "¿Quiere añadir un componente de alto valor añadido a su viaje o visita guiada de arquitectura, urbanismo o diseño?",
    "talks.p2":
      "Nuestro equipo buscará en nuestra red local para seleccionar al mejor profesional del sector de la construcción o del diseño con garantías de aportar un alto valor añadido al grupo durante sus actividades mediante una presentación profesional.",
    "talks.p3":
      "Presentaciones sobre temas concretos sugeridos por nuestros clientes o por Artchitectours, realizadas en lugares singulares.",
    "talks.p4":
      "Una presentación o charla introductoria a cargo de un profesional de la arquitectura o del diseño al inicio de las actividades centrará al grupo en el tema deseado, le dará las pautas clave y le ayudará a sacar el máximo partido a su visita guiada de arquitectura.",
    "talks.p5":
      "Ofrecemos servicio de traducción simultánea, interpretación, etc. para no tener que renunciar al mejor ponente por problemas de idioma.",
    "talks.advise": "y le asesoraremos.",

    // Trips Page
    "trips.eyebrow": "· Viajes de Arquitectura",
    "trips.title": "Viajes de arquitectura de varios días dirigidos por arquitectos",
    "trips.intro":
      "Desde nuestra sede en Barcelona, nuestros arquitectos diseñan su programa de viaje en español, inglés, francés, portugués, alemán o catalán. Como expertos en destinos, rutas y viajes de arquitectura, muchas de nuestras rutas, itinerarios y edificios no forman parte del circuito turístico habitual.",
    "trips.section_title": "Viajes de arquitectura programados y a medida",
    "trips.section_desc":
      "Los viajes incluyen visitas guiadas a edificios emblemáticos, reuniones con estudios locales cuando es posible, traslados, hoteles seleccionados con un punto de vista arquitectónico y un guía-arquitecto a tiempo completo.",
    "trips.plan_button": "Planificar viaje",
    "trips.tailor_button": "A medida",
    "trips.tag": "Artchitectours Travel",

    // Workshops Page
    "workshops.title": "TALLERES DE ARQUITECTURA",
    "workshops.p1":
      "Talleres educativos de arquitectura para estudiantes o para el público en general para aprender los fundamentos básicos de la arquitectura y captar el enfoque arquitectónico de cada edificio o actividad.",
    "workshops.p2":
      "Los talleres son muy útiles como incentivo, motivando el trabajo en equipo, haciendo pensar y colaborar a las personas en una actividad manual e intelectual que puede resultar muy positiva y hacer que los grupos se unan.",
    "workshops.p3":
      "La arquitectura y el diseño forman parte de nuestra vida cotidiana, por lo que los participantes recordarán nuestros talleres de arquitectura y diseño durante mucho tiempo.",
    "workshops.p4":
      "Talleres de arquitectura y talleres para estudiantes, diseñamos su taller en universidades locales de arquitectura y diseño, desde un mini taller de 4 horas hasta cursos de 2-3 días. Estos talleres ponen a los estudiantes en contacto con los locales, les proporcionan una formação complementar necessária no viaje e, em alguns casos, podem ser convalidados como créditos de estudo na sua universidade de origem.",
    "workshops.advise": "y le informaremos.",

    // Tailor Made Page
    "tailor.title": "TOURS A MEDIDA",
    "tailor.p1":
      "Explíquenos la idea u objetivo que quiere conseguir realizando la visita guiada con nuestro guía arquitecto dependiendo de la ciudad a la que viaje y crearemos visitas a medida en función del tiempo disponible para la visita guiada de arquitectura o diseño.",
    "tailor.p2":
      "En caso de estar interesado, podemos organizar visitas al interior de edificios públicos o privados en los que alguien que viajara por su cuenta no podría entrar sin la ayuda de Artchitectours.",
    "tailor.p3":
      "Nuestros tours a medida de arquitectura y visitas guiadas de diseño están cuidadosamente planificados para adaptarse a cada grupo en particular: desde la asignación del guía de arquitectura adecuado hasta los descansos, el tipo de transporte, etc.",
    "tailor.p4":
      "Como agencia de viajes ofrecemos restaurantes, transporte, entradas, extras, hoteles... para hacer de su visita guiada una experiencia completa para los sentidos.",
    "tailor.competition_title": "Apoyo a concursos de arquitectura",
    "tailor.competition_p":
      "En caso de planificar un concurso de arquitectura, una buena idea es explorar y estudiar el terreno y los temas relevantes implicados durante los trabajos preparatorios. Contáctenos y le apoyaremos.",
    "tailor.form_title": "Diseñar mi tour a medida",
    "tailor.submit": "Solicitar propuesta",

    // Packages Page
    "packages.heading": "CATÁLOGO DE TOURS",
    "packages.eyebrow": "· Catálogo de Tours",
    "packages.title": "Tours de arquitectura de 4 horas, 8 horas, 2 días y 3 días",
    "packages.intro":
      "Nuestro catálogo de tours de arquitectura incluye itinerarios cuidadosamente diseñados de duración y ruta fijas, normalmente de 4 u 8 horas, pero conectando diferentes visitas pueden ampliarse a dos o tres días. Deje que nuestros arquitectos le asesoren sobre cómo aprovechar al máximo su visita guiada en cada ciudad.",
    "packages.example_tour": "Tour de ejemplo: ver un itinerario completo",
    "packages.form_title": "Reservar un tour del catálogo",
    "packages.submit": "Solicitar tour del catálogo",

    // Reviews Page
    "reviews.eyebrow": "· Opiniones",
    "reviews.title": "Lo que dicen nuestros viajeros",
    "reviews.intro":
      "Una selección de opiniones recientes de nuestros viajes de arquitectura por el mundo.",

    // Newsletter Page
    "newsletter.eyebrow": "· Boletín",
    "newsletter.title": "Suscríbase a nuestro boletín",
    "newsletter.intro":
      "Suscríbase a nuestro boletín para recibir nuestras últimas noticias y actualizaciones",

    // Footer More Info
    "footer.more_info": "Más Información",
    "footer.less_info": "Menos Información",
    "footer.legal_note": "Aviso Legal",
    "footer.hero_eyebrow": "Tours de Arquitectura a Medida",
    "footer.hero_title": "¿Planeas un grupo, viaje corporativo o itinerario a medida?",
    "footer.hero_desc":
      "Nuestros arquitectos asesores de viajes ayudan con visitas privadas a medida, grupos universitarios y planificación de rutas personalizadas.",
    "footer.whatsapp_chat": "Chat WhatsApp",
    "footer.inquire_now": "Consultar Ahora",
    "footer.reviews_verified": "Más de 250 Reseñas Verificadas en Google",
    "footer.license_title": "Licencia GC-002148",
    "footer.license_desc": "Agencia Oficial Registrada",
    "footer.security_title": "Seguridad SSL de 256 bits",
    "footer.security_desc": "Pago Seguro PCI-DSS Nivel 1",
    "footer.sustainability_title": "100% Neutro en Carbono",
    "footer.sustainability_desc": "Reforestación Verificada",
    "footer.col1_title": "Sede Central",
    "footer.col1_desc":
      "Artchitectours es una agencia de viajes internacional con licencia oficial que diseña tours guiados de arquitectura especializados dirigidos por arquitectos en activo por todo el mundo.",
    "footer.col1_hours": "Lun – Vie: 09:30 – 18:00 CET",
    "footer.col2_title": "Tours Especializados",
    "footer.all_tours": "Todos los Tours Guiados",
    "footer.destinations": "Todos los Destinos",
    "footer.col3_title": "Servicios y Planificación",
    "footer.events": "Eventos de Arquitectura",
    "footer.trips": "Viajes de Estudio de Arquitectura",
    "footer.col4_title": "Compromiso Global",
    "footer.unicef_title": "Socio Corporativo de UNICEF",
    "footer.unicef_desc":
      "Apoyando el bienestar infantil y las iniciativas de viajes educativos sostenibles a nivel internacional.",
    "footer.guides_title": "Guías Arquitectos Titulados",
    "footer.guides_desc":
      "Cada tour está diseñado y dirigido exclusivamente por arquitectos locales en ejercicio en cada ciudad.",
    "footer.payment_title": "Pago y Facturación",
    "footer.payment_desc":
      "Tarjetas de crédito, PayPal, transferencias bancarias y facturación para empresas disponibles.",
    "footer.accepted_payments": "Pagos Aceptados:",
    "footer.follow_us": "Síguenos:",

    // Events
    "events.title": "Eventos de Arquitectura y Apoyo a Congresos",
    "events.intro_p1": "Organizamos eventos profesionales de arquitectura: congresos, rutas temáticas, visitas guiadas y charlas adaptadas a su organización.",
    "events.intro_p2": "Nuestros arquitectos-guías gestionan ponentes, itinerarios, servicios y catering para que usted pueda centrarse en los objetivos de su evento.",
    "events.gallery_eyebrow": "· GALERÍA DE EVENTOS",
    "events.gallery_heading": "De nuestros congresos y eventos de arquitectura",
    "events.select_timeline": "Seleccione un nodo cronológico para ver detalles",

    // CSR
    "csr.eyebrow": "RSC",
    "csr.title": "Responsabilidad Social Corporativa",
    "csr.intro": "Reconocemos el profundo impacto de los viajes y la arquitectura en las comunidades locales y el medio ambiente.",
    "csr.initiatives_title": "Nuestras Iniciativas de RSC",
    "csr.unicef_tab_title": "UNICEF · Pymes Amigas",
    "csr.unicef_partner_since": "Socio desde 2021",
    "csr.co2_tab_title": "Compensación de CO2 · Sostenibilidad",
    "csr.co2_tab_subtitle": "Compensando las emisiones de los viajes",
    "csr.unicef_p1": "Desde 2021, Artchitectours forma parte del programa Pymes Amigas de UNICEF, una iniciativa dirigida a pequeñas y medianas empresas, colegios profesionales y otros colectivos del sector privado comprometidos con la infancia y el desarrollo sostenible. Contribuimos con una donación anual al programa \"Multiplica por la Infancia\" de UNICEF España, que agrupa aportaciones para multiplicar su impacto.",
    "csr.unicef_p2": "Las entidades de Multiplica donan a Escuelas para África, iniciativa fundada en 2004 junto a la Fundación Nelson Mandela y la Fundación Peter Krämer para construir escuelas amigas de la infancia: espacios seguros que aúnan educación con acceso a agua, salud, alimentación y saneamiento.",
    "csr.unicef_stat1_label": "Niños beneficiados desde 2005",
    "csr.unicef_stat2_label": "Países africanos, con especial atención a niños con discapacidades",
    "csr.unicef_caption": "El CEO de Artchitectours, D. Jordi Puig, con la Miembro del Patronato del Comité Español de UNICEF, Dña. Anna Folch.",
    "csr.co2_p1": "Nuestro compromiso con el medio ambiente es una prioridad que guía todas nuestras acciones. A través de nuestra colaboración con Sustainable Travel International (STI), entidad que conecta a viajeros y empresas con proyectos verificados de compensación de carbono desde 2002, compensamos el 100% de las emisiones de CO₂ generadas por nuestros viajes, invirtiendo en proyectos internacionales auditados que protegen ecosistemas vulnerables e impulsan las energías renovables.",
    "csr.table_trip": "Viaje",
    "csr.table_days": "Días",
    "csr.table_offset": "Compensación CO₂",
    "csr.co2_projects_title": "Proyectos que ayudamos a apoyar",

    // Homepage
    "home.hero_title": "Descubre Ciudades\na Través de la Arquitectura",
    "home.hero_subtitle": "Tours privados de arquitectura, eventos, charlas y talleres dirigidos por arquitectos locales.",
    "home.destinations_title": "Tours de Arquitectura en las Ciudades más Vanguardistas del Mundo",
    "home.destinations_intro": "Cada itinerario se construye en torno a los edificios, no a listas turísticas. Nuestros tours de arquitectura están guiados por arquitectos locales que conocen la historia del diseño de cada ciudad, los proyectos actuales y los estudios que vale la pena visitar: desde la vivienda modernista de Copenhague hasta la arquitectura residencial experimental de Tokio.",
    "home.services_title": "Tours Guiados de Arquitectura, Eventos y Viajes Corporativos",
    "home.services_intro": "Tanto si viaja solo, si planea un viaje de estudios para su equipo o si organiza un congreso, diseñamos viajes centrados en la arquitectura según los intereses de su grupo: tours públicos, eventos privados y viajes corporativos totalmente gestionados.",
    "home.events_talks_title": "Eventos de Arquitectura y Charlas Guiadas",
    "home.study_trips_title": "Viajes de Estudio Corporativos",
    "home.study_trips_desc": "Organice su viaje de estudios para poner al día a su equipo o como incentivo para sus clientes o proveedores. Adaptamos los contenidos a los intereses de su empresa o institución. Delegue el éxito de sus viajes en nuestros profesionales y obtenga el mejor rendimiento posible a su presupuesto.",
    "home.congresses_title": "Congresos y Viajes en Grupo",
    "home.congresses_desc": "Como expertos en arquitectura encontraremos la mejor ubicación para su congreso, hoteles con interés en diseño y arquitectura, las actividades temáticas más adecuadas para su público o grupo, los mejores ponentes, rutas, guías-arquitectos, servicios y catering.",
    "home.stories_title": "Opiniones de Viajeros, Instagram e Historias de Arquitectura",
    "home.stories_intro": "Descubra lo que dicen los viajeros sobre recorrer ciudades con arquitectos locales, síganos en Instagram y lea nuestras últimas historias sobre arquitectura y viajes por todo el mundo.",
    "home.faq_title": "Preguntas Frecuentes",
    "home.instagram": "Instagram",
    "nav.trips": "Viajes",

    "faq.q1": "¿Qué es un tour de arquitectura?",
    "faq.a1": "Un tour de arquitectura es una visita guiada centrada en los edificios, el diseño urbano y la historia arquitectónica de una ciudad, dirigida por un arquitecto local profesional.",
    "faq.q2": "¿Quién dirige los tours de Artchitectours?",
    "faq.a2": "Nuestros tours son dirigidos por arquitectos locales, urbanistas, profesores, diseñadores y otros profesionales de la arquitectura que viven y trabajan en la ciudad que visitas.",
    "faq.q3": "¿Quién puede unirse a un tour de arquitectura?",
    "faq.a3": "Nuestros tours están abiertos a cualquier persona interesada en la arquitectura, el diseño, el urbanismo y el entorno construido. No se requiere experiencia profesional previa.",
    "faq.q4": "¿En qué ciudades ofrecen tours de arquitectura?",
    "faq.a4": "Ofrecemos tours de arquitectura en ciudades de todo el mundo destacadas por su diseño, y añadimos nuevos destinos con regularidad. Consulta nuestra lista de destinos para más información.",
    "faq.q5": "¿Ofrecen tours programados?",
    "faq.a5": "No. Todos nuestros tours son privados y adaptados a los intereses, horario y nivel de conocimientos de cada cliente. Personalizamos el itinerario para cada grupo.",
    "faq.q6": "¿Cómo reservo un tour de arquitectura?",
    "faq.a6": "Explora nuestra página de tours para ver los itinerarios disponibles o contáctanos directamente para planificar un viaje de arquitectura a medida.",
    "faq.q7": "¿Por qué elegir un tour de arquitectura?",
    "faq.a7": "Un tour de arquitectura ofrece una forma diferente de descubrir una ciudad a través de sus edificios, espacios, historia y evolución urbana, comprendiendo las ideas detrás de cada lugar.",
    "faq.q8": "¿En qué idiomas están disponibles sus tours de arquitectura?",
    "faq.a8": "Los idiomas disponibles dependen del destino y de la disponibilidad de nuestros guías locales.\n\nOfrecemos tours en diferentes idiomas según la ciudad. Si tienes una petición específica, contáctanos y haremos todo lo posible por adaptarnos.",
  },
  FRA: {
    // Navigation
    "nav.contact": "CONTACT",
    "nav.about": "À PROPOS DE NOUS",
    "nav.events": "ÉVÉNEMENTS",
    "nav.tours": "VISITES",
    "nav.destinations": "DESTINATIONS",
    "nav.blog": "BLOG",
    "nav.newsletter": "NEWSLETTER ·",
    "nav.reviews": "AVIS ·",
    "nav.csr": "RSE ·",
    "tours.tailor_made_badge": "TOURS SUR MESURE",
    "tours.tailor_made_desc":
      "Chaque projet, groupe et voyage est unique. Partagez vos intérêts, vos objectifs ou le but de votre visite, et nous créerons une visite d'architecture ou de design sur mesure avec l'un de nos architectes locaux experts. Chaque itinéraire est adapté à vos objectifs, vous aidant à tirer le meilleur parti de votre temps.",
    "tours.packages_badge": "CATALOGUE DE TOURS",
    "tours.packages_desc":
      "Nos visites architecturales standard proposent des itinéraires soigneusement conçus avec des parcours et des durées fixes, offrant une introduction idéale aux points forts de chaque destination. Animées par des architectes locaux experts, les visites durent généralement 4 ou 8 heures, avec la possibilité de combiner des itinéraires dans des programmes sur plusieurs jours.",
    "tours.workshops_badge": "ATELIERS",
    "tours.workshops_desc":
      "Nos ateliers d'architecture sont conçus pour les étudiants, les professionnels et toute personne intéressée par l'architecture et le design. Alliant activités pratiques et conseils d'experts, ils explorent les principes de l'architecture tout en encourageant la créativité, l'esprit critique et une compréhension plus approfondie des bâtiments, des espaces et des villes que visitent les participants.",
    "tours.talks_badge": "CONFÉRENCES D'ARCHITECTURE",
    "tours.talks_desc":
      "Enrichissez votre voyage d'architecture, d'urbanisme ou de design avec une conférence exclusive animée par un architecte, un designer ou un expert local. Adaptées aux intérêts de votre groupe et organisées dans des lieux uniques, ces sessions offrent des perspectives précieuses. Une interprétation et une traduction simultanées peuvent également être organisées si nécessaire.",
    "tours.page_title": "Visites guidées d'architecture dans plus de 90 villes",
    "tours.page_intro":
      "Un catalogue mondial d'itinéraires menés par des architectes : icônes contemporaines, patrimoine moderniste, promenades urbanistiques et itinéraires axés sur le design.",
    "tours.latest_news": "Dernières actualités des visites",
    "tours.duration": "Durée",
    "tours.group_size": "Taille du groupe",
    "tours.customizable": "Personnalisable",
    "tours.languages_available": "Langues disponibles",
    "tours.tour_highlights": "Points forts du tour",
    "tours.description": "Description",
    "tours.book_this_tour": "Réserver ce tour",
    "tours.request_tour_email": "Demander le tour par e-mail",
    "tours.loading_details": "Chargement des détails de la visite...",
    "tours.not_found": "Visite introuvable",
    "tours.back_to_tours": "Retour aux visites",
    "tours.exclusive_title": "Visites d'architecture exclusives et privées",
    "tours.exclusive_p1":
      "Nos visites avec des architectes sont privées et personnalisées pour chaque client. Nous ne proposons pas de visites programmées.",
    "tours.exclusive_p2":
      "Les itinéraires proposés sont des idées de parcours dans chaque ville ; nous personnaliserons tout selon vos préférences et vos intérêts.",
    "tours.exclusive_p3":
      "Nous vous prions de bien vouloir nous prévenir à l'avance, car nous ne pouvons pas accepter les demandes de dernière minute. Cela nous permet de planifier soigneusement et d'offrir la meilleure expérience possible.",
    "tours.exclusive_p4":
      "Contactez-nous pour demander un devis pour votre visite individuelle ou pour votre groupe.",
    "common.yes": "Oui",
    "common.no": "Non",
    "common.day": "Jour",
    "common.days": "Jours",
    "common.hours": "Heures",
    "blog.title": "BLOG ·",
    "blog.intro":
      "Explorez l'architecture, le design, les villes et les voyages à travers des articles d'experts, des récits inspirants et des perspectives uniques du monde entier.",
    "blog.read_article": "Lire l'article",

    // UI Common
    choose_language: "Choisissez votre langue",
    all_rights_reserved: "Tous droits réservés",
    default_marquee:
      "PLANIFIEZ VOTRE ANNÉE DE VISITES D'ARCHITECTURE · RÉSERVEZ VOTRE PLACE MAINTENANT · COMMENCEZ À DÉCOUVRIR ·",
    home_marquee:
      "AGENCE DE VOYAGE EXPERTE EN VISITES D'ARCHITECTURE · ANIMÉE PAR DES ARCHITECTES · FOCUS ARQUITECTURE, URBANISME ET DESIGN · VOYAGEZ : VIVEZ L'ARCHITECTURE ·",
    read_more: "Lire plus",
    contact_us: "Contactez-nous",
    send_message: "Envoyer le message",
    clear: "Effacer",
    city: "ville",
    cities: "villes",
    found: "trouvées",
    "breadcrumbs.home": "Accueil",
    "breadcrumbs.back": "Retour",
    "breadcrumbs.other_tours_in": "Autres visites à",
    "breadcrumbs.see_all_city": "Voir toutes les visites à",
    "breadcrumbs.more_tours": "Plus de visites d'architecture",
    "breadcrumbs.no_other_tours_city": "Aucune autre visite actuellement programmée dans cette ville. Découvrez d'autres destinations ci-dessous.",
    "nav.legal_note": "MENTIONS LÉGALES",
    "nav.architecture_trips": "VOYAGES D'ARCHITECTURE",

    // Homepage
    "hero.typography": "TYPOGRAPHIE:\nTT INTERPHASES\nMONO",
    "guides.description":
      "Nos guides sont des professionnels du bâtiment et des travaux publics : urbanistes, architectes, paysagistes, ingénieurs… Tous résidents des villes de nos visites et voyages. Ne manquez pas l'opportunité de vivre cette expérience unique où vous profiterez de l'expérience et du professionnalisme de nos guides.",
    events: "Événements",
    tours: "Visites",

    // Destinations Page
    "destinations.title": "Villes architecturales, sélectionnées par des architectes",
    "destinations.intro":
      "Un index vivant des villes où nos guides-architectes mènent des visites: des monuments modernistes canoniques, des icônes contemporaines et des joyaux urbains cachés à travers plus de 90 destinations dans le monde.",
    "destinations.search_placeholder": "Rechercher des villes...",
    "destinations.all_regions": "Toutes les régions",
    "destinations.select_country": "Sélectionner un pays",
    "destinations.no_matches": "Aucune ville ne correspond à votre recherche",
    "destinations.no_matches_tip": "Essayez un autre nom de ville ou effacez le filtre de pays.",

    // About Page
    "about.eyebrow": "· À Propos de Nous",
    "about.title": "Une agence de voyage animée par des architectes",
    "about.intro":
      "Artchitectours est l'agence de voyages, visites et événements de référence mondiale liée à l'architecture et à l'urbanisme. Nos guides sont des architectes praticiens, urbanistes, paysagistes et ingénieurs — résidents des villes qu'ils font découvrir.",
    "stats.collaborators": "Collaborateurs",
    "stats.cities": "Villes",
    "stats.countries": "Pays",
    "stats.persons_per_year": "Personnes par an",
    "stats.clients": "Clients",
    "about.heading":
      "Artchitectours est l'agence de voyages, de visites et d'événements de référence mondiale liée à l'architecture et à l'urbanisme dans le monde entier.",
    "about.p1":
      "Nous avons commencé en 2005 en faisant des visites guidées avec des architectes à Barcelone et depuis lors, notre vocation a été de nous développer en couvrant de nouveaux pays et de nouvelles villes du monde entier avec nos services de visites guidées faites par des architectes, d'événements conçus par des architectes et de voyages axés sur l'architecture.",
    "about.p2":
      "Notre équipe formée d'architectes collaborateurs locaux à travers le monde s'emploie à diffuser l'architecture, l'urbanisme et le design à travers leur passion et leurs connaissances.",
    "about.p3":
      "Nous sommes une agence mondiale de voyages et d'événements qui offre ses services aux acteurs du secteur de la construction (universités, entreprises privées, organismes publics), ainsi qu'au secteur des voyages de motivation, du tourisme et des congrès dans le monde entier.",
    "about.p4":
      "Nos clients viennent de différents pays du monde entier et voyagent vers d'autres pays du globe.",
    "about.p5_part1":
      "Notre siège social est à Barcelone (Espagne), d'où notre équipe d'architectes concevra et préparera votre voyage ou événement sur mesure, et choisira les architectes les plus appropriés pour votre ",
    "about.p5_part2":
      " axé sur l'architecture, en fonction de votre groupe ou de votre destination.",
    "about.p6_part1":
      "Si vous souhaitez obtenir de plus amples informations sur Artchitectours, n'hésitez pas à nous contacter à l'adresse ",
    "about.p6_part2": ".",
    "about.mission_title": "· Notre mission",
    "about.mission_desc":
      "Donner un sens aux voyages d'architecture. Chaque itinéraire est construit avec les mêmes critères qu'un architecte praticien appliquerait pour son propre voyage — avec la logistique, les accès et les relations locales d'une agence de voyage complète.",
    "about.keep_updated": "Restez à jour",
    "about.newsletter_title": "· Abonnement à la Newsletter",
    "about.newsletter_desc":
      "Abonnez-vous à notre newsletter pour recevoir nos dernières actualités et mises à jour",

    // Contact Page
    "contact.eyebrow": "· Contact",
    "contact.title": "Faites-nous part de votre projet de visite d'architecture",
    "contact.intro":
      "Nous répondons sous 48 heures. Envoyez-nous la ville, le groupe et les dates — notre équipe d'architectes reviendra vers vous avec une proposition.",
    "contact.reach_us": "Nous contacter",
    "contact.mail": "E-mail",
    "contact.mail_response": "Réponse sous 24/48 heures (Lun-Ven)",
    "contact.skype": "Skype",
    "contact.call_center": "Centre d'appels",
    "contact.business_hours": "Heures d'ouverture",
    "contact.business_hours_details": "Lun-Ven · 09h30-18h00 (CET)",

    // Form fields & messages
    "form.label.name": "Nom",
    "form.label.firstName": "Prénom",
    "form.label.lastName": "Nom",
    "form.label.email": "Adresse e-mail",
    "form.label.city": "Ville",
    "form.label.group": "Taille du groupe",
    "form.label.date": "Date souhaitée",
    "form.label.select_date": "Choisir une date...",
    "form.label.clear_date": "Effacer la date",
    "form.label.message": "Votre projet de visite d'architecture et message",
    "form.label.language": "Langue préférée",
    "form.placeholder.language": "Choisissez la langue",
    "form.label.phone": "Numéro de téléphone",
    "form.label.phone_country": "Indicatif",
    "form.label.destination": "Pays",
    "form.label.country": "Pays",
    "form.label.select_country": "Sélectionner un pays",
    "form.label.groupSize": "Taille du groupe",
    "form.label.inquiryType": "Type de demande",
    "form.label.newsletter": "Newsletter",
    "form.label.duration": "Durée (heures / jours)",
    "form.label.interests": "Intérêts (contemporain, modernisme, urbanisme, paysage, intérieurs…)",
    "form.label.package": "Forfait (4h / 8h / 2j / 3j)",
    "form.label.preferred_date": "Date préférée",
    "form.label.anything_else": "Autre chose ?",
    "form.status.success": "Message reçu. Nous répondrons sous 24/48h.",
    "form.status.success_title": "Demande Envoyée avec Succès",
    "form.status.success_email_sent": "Un e-mail de confirmation contenant une copie de votre demande a été envoyé à",
    "form.status.reply_time_detailed": "Notre équipe d'architectes-guides examinera vos souhaits et vous répondra avec une proposition personnalisée sous 24 à 48 heures.",
    "form.status.send_another": "Envoyer une autre demande",
    "form.status.submitting": "Envoi de votre message...",
    "form.status.reply_time": "Nous répondons sous 24 à 48 heures.",
    "form.status.news_success": "Merci pour votre abonnement !",
    "form.status.news_success_details":
      "Nous avons bien reçu votre demande d'abonnement. Vous êtes désormais inscrit pour recevoir notre newsletter et nos actualités.",
    "form.label.subscribe_newsletter": "Oui, je souhaite recevoir la newsletter d'Artchitectours",
    "form.label.consent_prefix": "J'ai lu et j'accepte les",
    "form.label.consent_legal_link": "Mentions Légales et Politique de Confidentialité",
    "form.label.consent_suffix": "et je consens au traitement de mes données personnelles pour la gestion de ma demande.",
    "form.label.consent_required": "Veuillez accepter les mentions légales et la politique de confidentialité pour envoyer.",
    "form.label.recaptcha_required": "Veuillez valider le reCAPTCHA.",
    "form.legal.disclaimer": "Responsable du traitement : Artchitectours Travel S.L. Finalité : Traiter votre demande et vous fournir les devis souhaités. Droits : Accès, rectification et suppression à info@artchitectours.com.",
    "form.label.no": "Non",
    "form.placeholder.destination_eg": "ex. Espagne, France, Japon",
    "form.placeholder.inquiry_choose": "Choisissez une option",
    "form.label.inquiry_news": "Abonnement à la Newsletter",
    "form.label.inquiry_package": "Catalogue de tours",
    "form.label.inquiry_tailor": "Visite sur mesure",
    "form.label.inquiry_workshop": "Atelier d'architecture",
    "form.label.inquiry_talk": "Conférence d'architecture",
    "form.label.inquiry_other": "Autre",
    "form.label.send_subscription": "Envoyer l'abonnement",

    // Events Page
    "events.eyebrow": "· Événements",
    "events.title": "Événements d'architecture, congrès et délégations",
    "events.intro":
      "Nous sommes une agence événementielle formée d'architectes, spécialisée dans la construction, l'architecture, l'urbanisme et le design. Nous coordonnons de bout en bout l'aspect architectural de votre événement : lieu, parcours thématiques, intervenants et guides-architectes.",
    "events.how_we_work": "Comment nous travaillons",
    "events.planning_title": "Vous planifiez un congrès ou une délégation ?",
    "events.talk_team": "Parlez à notre équipe événementielle",
    "events.reference_images": "Images de référence",
    "events.close": "Fermer",
    "events.request_category": "Demander cette catégorie",

    // Static Tours Sub-Pages
    "tours.popular": "Visites Recommandées",
    "badge.new": "NOUVEAU",
    "tours.tour": "visite",
    "tours.tours": "visites",
    "tours.search_placeholder": "Rechercher par nom de visite ou destination...",
    "tours.languages_available": "Langues Disponibles",
    "tours.no_search_results": "Aucune visite ne correspond à votre recherche.",
    "tours.featured_itineraries": "Itinéraires Vedettes",

    // Talks Page
    "talks.title": "CONFÉRENCES D'ARCHITECTURE",
    "talks.p1":
      "Vous souhaitez ajouter un élément à forte valeur ajoutée à votre voyage ou visite guidée d'architecture, d'urbanisme ou de design ?",
    "talks.p2":
      "Notre équipe cherchera dans notre réseau local afin de sélectionner le meilleur professionnel du secteur du bâtiment ou du design avec des garanties d'apporter une forte valeur ajoutée au groupe lors de ses activités à travers une présentation professionnelle.",
    "talks.p3":
      "Présentations sur des sujets concrets suggérés par nos clients ou suggérés par Artchitectours, réalisées dans des lieux singuliers.",
    "talks.p4":
      "Une présentation ou une conférence d'introduction par un professionnel de l'architecture ou du design au début des activités permettra de concentrer le groupe sur le sujet souhaité, de lui donner des instructions clés et de l'aider à tirer le meilleur parti de votre visite architecturale guidée.",
    "talks.p5":
      "Nous proposons un service de traduction simultanée, d'interprétation, etc. afin de ne pas devoir renoncer au meilleur orateur pour des raisons linguistiques.",
    "talks.advise": "et nous vous conseillerons.",

    // Trips Page
    "trips.eyebrow": "· Voyages d'Architecture",
    "trips.title": "Voyages d'architecture de plusieurs jours dirigés par des architectes",
    "trips.intro":
      "Depuis notre siège à Barcelone, nos architectes conçoivent votre programme de voyage en espagnol, anglais, français, portugais, allemand ou catalan. En tant qu'experts des destinations, des itinéraires et des voyages d'architecture, nombre de nos itinéraires, parcours et bâtiments ne font pas partie du circuit touristique habituel.",
    "trips.section_title": "Voyages d'architecture programmés & sur mesure",
    "trips.section_desc":
      "Les voyages comprennent des visites guidées de bâtiments emblématiques, des rencontres avec des agences locales lorsque cela est possible, des transferts, des hôtels sélectionnés pour leur intérêt architectural, et un guide-architecte à plein temps.",
    "trips.plan_button": "Planifier un voyage",
    "trips.tailor_button": "Sur mesure",
    "trips.tag": "Artchitectours Travel",

    // Workshops Page
    "workshops.title": "ATELIERS D'ARCHITECTURE",
    "workshops.p1":
      "Ateliers pédagogiques d'architecture pour étudiants ou grand public pour apprendre les bases fondamentales de l'architecture et saisir l'approche architecturale de chaque bâtiment ou activité.",
    "workshops.p2":
      "Les ateliers sont très utiles comme outil de motivation, encourageant le travail d'équipe, poussant les participants à réfléchir et collaborer dans le cadre d'une activité manuelle et intellectuelle positive qui rassemble les groupes.",
    "workshops.p3":
      "L'architecture et le design font partie de notre vie quotidienne, les participants se souviendront donc longtemps de nos ateliers d'architecture et de design.",
    "workshops.p4":
      "Ateliers d'architecture et workshops pour étudiants, nous concevons votre atelier d'architecture dans les universités locales, d'une mini-session de 4 heures à des cours de 2-3 jours. Ces ateliers mettent les étudiants en contact avec des professionnels locaux, apportent une formation complémentaire précieuse au voyage et, dans certains cas, peuvent être validés comme crédits d'études dans leur université d'origine.",
    "workshops.advise": "et nous vous informerons.",

    // Tailor Made Page
    "tailor.title": "VISITES SUR MESURE",
    "tailor.p1":
      "Expliquez-nous l'idée ou l'objectif que vous souhaitez atteindre lors de la visite guidée avec notre guide-architecte selon la ville où vous voyagez, et nous créerons des visites sur mesure en fonction du temps dont vous disposez.",
    "tailor.p2":
      "Si vous le souhaitez, nous pouvons organiser des visites d'intérieurs de bâtiments publics ou privés qu'un voyageur individuel ne pourrait visiter sans l'aide d'Artchitectours.",
    "tailor.p3":
      "Nos visites d'architecture sur mesure et guidées sur le design sont minutieusement planifiées pour s'adapter à chaque groupe : de l'attribution du guide-architecte idéal aux pauses de repos, type de transport, etc.",
    "tailor.p4":
      "En tant qu'agence de voyage, nous proposons des restaurants, des transports, des billets d'entrée, des suppléments, des hôtels... pour faire de votre visite guidée une expérience sensorielle complète.",
    "tailor.competition_title": "Accompagnement aux concours d'architecture",
    "tailor.competition_p":
      "Si vous préparez un concours d'architecture, il est judicieux d'explorer et d'étudier le terrain et les thèmes associés lors des phases préparatoires. Contactez-nous et nous vous accompagnerons.",
    "tailor.form_title": "Concevoir ma visite sur mesure",
    "tailor.submit": "Demander une proposition",

    // Packages Page
    "packages.heading": "CATALOGUE DE TOURS",
    "packages.eyebrow": "· Catalogue de Tours",
    "packages.title": "Visites d'architecture de 4h, 8h, 2 jours et 3 jours",
    "packages.intro":
      "Notre catalogue de visites d'architecture propose des itinéraires soigneusement conçus avec une durée et un parcours fixes — généralement 4 ou 8 heures, mais ils peuvent s'étendre sur deux ou trois jours en combinant différentes visites. Laissez nos architectes vous conseiller pour optimiser votre visite guidée dans chaque ville.",
    "packages.example_tour": "Exemple de visite : voir un itinéraire complet",
    "packages.form_title": "Réserver une visite du catalogue",
    "packages.submit": "Demander la visite du catalogue",

    // Reviews Page
    "reviews.eyebrow": "· Avis",
    "reviews.title": "Ce que disent nos voyageurs",
    "reviews.intro":
      "Une sélection d'avis récents de nos visites d'architecture à travers le monde.",

    // Newsletter Page
    "newsletter.eyebrow": "· Newsletter",
    "newsletter.title": "Abonnez-vous à notre newsletter",
    "newsletter.intro":
      "Abonnez-vous à notre newsletter pour recevoir nos dernières actualités et mises à jour",

    // Footer More Info
    "footer.more_info": "Plus d'Infos",
    "footer.less_info": "Moins d'Infos",
    "footer.legal_note": "Mentions Légales",
    "footer.hero_eyebrow": "Visites d'Architecture sur Mesure",
    "footer.hero_title":
      "Vous planifiez un groupe, un voyage d'études ou un itinéraire sur mesure ?",
    "footer.hero_desc":
      "Nos architectes conseillers en voyages vous accompagnent pour vos visites privées sur mesure, groupes universitaires et itinéraires personnalisés.",
    "footer.whatsapp_chat": "Chat WhatsApp",
    "footer.inquire_now": "Demander un Devis",
    "footer.reviews_verified": "Plus de 250 Avis Google Vérifiés",
    "footer.license_title": "Licence GC-002148",
    "footer.license_desc": "Agence Officielle Enregistrée",
    "footer.security_title": "Sécurisé SSL 256 bits",
    "footer.security_desc": "Paiement Sécurisé PCI-DSS Niveau 1",
    "footer.sustainability_title": "100% Neutre en Carbone",
    "footer.sustainability_desc": "Reforestation Vérifiée",
    "footer.col1_title": "Siège Social",
    "footer.col1_desc":
      "Artchitectours est une agence de voyages internationale agréée concevant des visites d'architecture spécialisées dirigées par des architectes en exercice dans le monde entier.",
    "footer.col1_hours": "Lun – Ven : 09:30 – 18:00 CET",
    "footer.col2_title": "Visites Guidées",
    "footer.all_tours": "Toutes les Visites Guidées",
    "footer.destinations": "Toutes les Destinations",
    "footer.col3_title": "Services et Planification",
    "footer.events": "Événements d'Architecture",
    "footer.trips": "Voyages d'Études d'Architecture",
    "footer.col4_title": "Normes Mondiales",
    "footer.unicef_title": "Partenaire Entreprise UNICEF",
    "footer.unicef_desc":
      "Soutien au bien-être des enfants et aux initiatives de voyages éducatifs durables à l'international.",
    "footer.guides_title": "Guides Architectes Diplômés",
    "footer.guides_desc":
      "Chaque visite est conçue et animée exclusivement par des architectes locaux en exercice dans chaque ville.",
    "footer.payment_title": "Paiement et Facturation",
    "footer.payment_desc":
      "Cartes bancaires, PayPal, virements et facturation pour entreprises disponibles.",
    "footer.accepted_payments": "Paiements Acceptés :",
    "footer.follow_us": "Suivez-nous :",

    // Events
    "events.title": "Événements d'Architecture et Soutien aux Congrès",
    "events.intro_p1": "Nous organisons des événements d'architecture professionnels — congrès, parcours thématiques, visites guidées et conférences — adaptés à votre organisation.",
    "events.intro_p2": "Nos architectes-guides gèrent les conférenciers, les itinéraires, les services et la restauration afin que vous puissiez vous concentrer sur les objectifs de votre événement.",
    "events.gallery_eyebrow": "· GALERIE D'ÉVÉNEMENTS",
    "events.gallery_heading": "De nos congrès et événements d'architecture",
    "events.select_timeline": "Sélectionnez un point chronologique pour voir les détails",

    // CSR
    "csr.eyebrow": "RSE",
    "csr.title": "Responsabilité Sociale des Entreprises",
    "csr.intro": "Nous reconnaissons l'impact profond des voyages et de l'architecture sur les communautés locales et l'environnement.",
    "csr.initiatives_title": "Nos Initiatives RSE",
    "csr.unicef_tab_title": "UNICEF · Pymes Amigas",
    "csr.unicef_partner_since": "Partenaire depuis 2021",
    "csr.co2_tab_title": "Compensation CO2 · Durabilité",
    "csr.co2_tab_subtitle": "Compensation des émissions de voyage",
    "csr.unicef_p1": "Depuis 2021, Artchitectours fait partie du programme Pymes Amigas de l'UNICEF — une initiative destinée aux petites et moyennes entreprises, aux associations professionnelles et à d'autres groupes du secteur privé engagés en faveur de l'enfance et du développement durable. Nous versons un don annuel au programme « Multiplica por la Infancia » de l'UNICEF Espagne, qui mutualise de nombreuses collaborations pour démultiplier leur impact.",
    "csr.unicef_p2": "Les entités Multiplica font des dons à Écoles pour l'Afrique, une initiative fondée en 2004 avec la Fondation Nelson Mandela et la Fondation Peter Krämer pour bâtir des écoles adaptées aux enfants — des espaces sûrs qui associent éducation, accès à l'eau, soins de santé, alimentation et assainissement.",
    "csr.unicef_stat1_label": "Enfants soutenus depuis 2005",
    "csr.unicef_stat2_label": "Pays africains, avec une attention particulière aux enfants en situation de handicap",
    "csr.unicef_caption": "Le PDG d'Artchitectours, M. Jordi Puig, avec Mme Anna Folch, membre du conseil d'administration du comité espagnol de l'UNICEF.",
    "csr.co2_p1": "Notre engagement envers l'environnement est une priorité qui guide l'ensemble de nos actions. Grâce à notre partenariat avec Sustainable Travel International (STI) — qui met en relation voyageurs et entreprises avec des projets vérifiés de compensation carbone depuis 2002 — nous compensons 100 % des émissions de CO₂ générées par nos voyages, en investissant dans des projets internationaux audités qui protègent les écosystèmes vulnérables et encouragent les énergies renouvelables.",
    "csr.table_trip": "Voyage",
    "csr.table_days": "Jours",
    "csr.table_offset": "Compensation CO₂",
    "csr.co2_projects_title": "Projets que nous soutenons",

    // Homepage
    "home.hero_title": "Découvrez les Villes\nà Travers l'Architecture",
    "home.hero_subtitle": "Visites architecturales privées, événements, conférences et ateliers animés par des architectes locaux.",
    "home.destinations_title": "Visites Architecturales dans les Villes les Plus Design au Monde",
    "home.destinations_intro": "Chaque itinéraire est conçu autour des bâtiments et non d'une simple liste touristique. Nos visites d'architecture sont guidées par des architectes locaux qui connaissent l'histoire du design, les projets actuels et les studios incontournables — des logements modernistes de Copenhague à l'architecture résidentielle expérimentale de Tokyo.",
    "home.services_title": "Visites Guidées d'Architecture, Événements et Voyages d'Entreprise",
    "home.services_intro": "Que vous voyagiez seul, organisiez un voyage d'études pour votre équipe ou planifiez un congrès, nous concevons des voyages axés sur l'architecture selon les intérêts de votre groupe — visites publiques, événements privés et voyages d'affaires entièrement gérés.",
    "home.events_talks_title": "Événements d'Architecture et Conférences Guidées",
    "home.study_trips_title": "Voyages d'Études d'Entreprise",
    "home.study_trips_desc": "Organisez votre voyage d'études pour former votre équipe ou comme mesure incitative pour vos clients ou fournisseurs. Nous adaptons les contenus selon les intérêts de votre entreprise ou institution. Confiez le succès de vos voyages à nos professionnels et optimisez votre budget.",
    "home.congresses_title": "Congrès et Voyages en Groupe",
    "home.congresses_desc": "En tant qu'experts en architecture, nous trouverons le meilleur lieu pour votre congrès, des hôtels axés sur le design et l'architecture, les activités thématiques les plus adaptées à votre cible, les meilleurs conférenciers, itinéraires, guides-architectes, services et traiteurs.",
    "home.stories_title": "Avis de Voyageurs, Instagram et Récits d'Architecture",
    "home.stories_intro": "Découvrez les témoignages de voyageurs guidés par des architectes locaux, suivez-nous sur Instagram et lisez nos derniers récits d'architecture et de voyage à travers le monde.",
    "home.faq_title": "Foire Aux Questions",
    "home.instagram": "Instagram",
    "nav.trips": "Voyages",

    "faq.q1": "Qu'est-ce qu'une visite d'architecture ?",
    "faq.a1": "Une visite d'architecture est une visite guidée axée sur les bâtiments, l'urbanisme et l'histoire architecturale d'une ville, animée par un architecte local professionnel.",
    "faq.q2": "Qui anime les visites d'Artchitectours ?",
    "faq.a2": "Nos visites sont animées par des architectes locaux, des urbanistes, des professeurs et des professionnels de l'architecture vivant et travaillant dans la ville visitée.",
    "faq.q3": "Qui peut participer à une visite d'architecture ?",
    "faq.a3": "Nos visites d'architecture sont ouvertes à toute personne intéressée par l'architecture, le design et la ville. Aucun prérequis professionnel n'est exigé.",
    "faq.q4": "Dans quelles villes proposez-vous des visites d'architecture ?",
    "faq.a4": "Nous organisons des visites d'architecture dans des villes avant-gardistes du monde entier avec de nouvelles destinations ajoutées régulièrement.",
    "faq.q5": "Proposez-vous des visites programmées ?",
    "faq.a5": "Non. Toutes nos visites sont privées et personnalisées selon les intérêts, l'emploi du temps et le niveau de chaque client.",
    "faq.q6": "Comment réserver une visite d'architecture ?",
    "faq.a6": "Consultez notre page de visites pour voir les itinéraires disponibles ou contactez-nous directement pour concevoir un voyage sur mesure.",
    "faq.q7": "Pourquoi choisir une visite d'architecture ?",
    "faq.a7": "Une visite d'architecture offre une autre façon de comprendre la ville à travers ses espaces, son histoire et les idées de ses concepteurs.",
    "faq.q8": "En quelles langues vos visites sont-elles disponibles ?",
    "faq.a8": "Les langues disponibles dépendent de la destination et de nos guides locaux.\n\nNous proposons des visites en plusieurs langues. N'hésitez pas à nous contacter pour toute demande spécifique.",
  },
  PORT: {
    // Navigation
    "nav.contact": "CONTATO",
    "nav.about": "SOBRE NÓS",
    "nav.events": "EVENTOS",
    "nav.tours": "TOURS",
    "nav.destinations": "DESTINOS",
    "nav.blog": "BLOG",
    "nav.newsletter": "NEWSLETTER ·",
    "nav.reviews": "AVALIAÇÕES ·",
    "nav.csr": "RSE ·",
    "tours.tailor_made_badge": "TOURS SOB MEDIDA",
    "tours.tailor_made_desc":
      "Cada projeto, grupo e viagem é único. Compartilhe seus interesses, objetivos ou a finalidade da sua visita e criaremos um tour de arquitetura ou design sob medida com um de nossos arquitetos locais especialistas. Cada itinerário é adaptado aos seus objetivos, ajudando você a aproveitar ao máximo seu tempo.",
    "tours.packages_badge": "CATÁLOGO DE TOURS",
    "tours.packages_desc":
      "Nossos tours de arquitetura padrão apresentam itinerários cuidadosamente projetados com rotas e durações fixas, oferecendo uma introdução ideal aos destaques de cada destino. Conduzidos por arquitetos locais especialistas, os tours costumam durar 4 ou 8 horas, com a opção de combinar itinerários em programas de vários dias.",
    "tours.workshops_badge": "WORKSHOPS",
    "tours.workshops_desc":
      "Nossos workshops de arquitetura são projetados para estudantes, profissionais e qualquer pessoa interessada em arquitetura e design. Combinando atividades práticas com orientação especializada, eles exploram os princípios de l'arquitetura, incentivando a criatividade, o pensamento crítico e uma compreensão mais profunda dos edifícios, espaços e cidades visitados.",
    "tours.talks_badge": "PALESTRAS DE ARQUITETURA",
    "tours.talks_desc":
      "Aprimore sua viagem de arquitetura, urbanismo ou design com uma palestra exclusiva de um arquiteto, designer ou especialista local do setor. Adaptadas aos interesses do seu grupo e realizadas em locais singulares, essas sessões oferecem insights valiosos que enriquecem sua experiência. Interpretação e tradução simultâneas também podem ser organizadas, se necessário.",
    "tours.page_title": "Tours de arquitetura guiados em mais de 90 cidades",
    "tours.page_intro":
      "Um catálogo mundial de rotas lideradas por arquitetos: ícones contemporâneos, patrimônio modernista, caminhadas urbanas e itinerários focados em design.",
    "tours.latest_news": "Últimas notícias dos tours",
    "tours.duration": "Duração",
    "tours.group_size": "Tamanho do grupo",
    "tours.customizable": "Personalizável",
    "tours.languages_available": "Idiomas disponíveis",
    "tours.tour_highlights": "Destaques do tour",
    "tours.description": "Descrição",
    "tours.book_this_tour": "Reservar este tour",
    "tours.request_tour_email": "Solicitar tour por e-mail",
    "tours.loading_details": "Carregando detalhes do tour...",
    "tours.not_found": "Tour não encontrado",
    "tours.back_to_tours": "Voltar aos tours",
    "tours.exclusive_title": "Tours de arquitetura exclusivos e privados",
    "tours.exclusive_p1":
      "Nossos tours com arquitetos são privados e personalizados para cada cliente. Não oferecemos tours programados.",
    "tours.exclusive_p2":
      "Os itinerários propostos são ideias de rotas em cada cidade; personalizaremos tudo de acordo com suas preferências e interesses.",
    "tours.exclusive_p3":
      "Pedimos a gentileza de avisar com antecedência, pois não podemos atender pedidos de última hora. Isso nos permite planejar cuidadosamente e proporcionar a melhor experiência possível.",
    "tours.exclusive_p4":
      "Entre em contato conosco para solicitar um orçamento para seu tour individual ou para seu grupo.",
    "common.yes": "Sim",
    "common.no": "Não",
    "common.day": "Dia",
    "common.days": "Dias",
    "common.hours": "Horas",
    "blog.title": "BLOG ·",
    "blog.intro":
      "Explore a arquitetura, o design, as cidades e as viagens através de artigos de especialistas, histórias inspiradoras e perspectivas únicas de todo o mundo.",
    "blog.read_article": "Ler artigo",

    // UI Common
    choose_language: "Escolha seu idioma",
    all_rights_reserved: "Todos os direitos reservados",
    default_marquee:
      "PLANEJE SEU ANO DE TOURS DE ARQUITETURA · RESERVE SUA VAGA AGORA · COMECE A DESCOBRIR ·",
    home_marquee:
      "AGÊNCIA DE VIAGENS ESPECIALISTA EM TOURS DE ARQUITETURA · CURADA POR ARQUITETOS · FOCO EM ARQUITETURA, URBANISMO E DESIGN · VIAJE : VIVA A ARQUITETURA ·",
    read_more: "Ler mais",
    contact_us: "Contate-nos",
    send_message: "Enviar mensagem",
    clear: "Limpar",
    city: "cidade",
    cities: "cidades",
    found: "encontradas",
    "breadcrumbs.home": "Início",
    "breadcrumbs.back": "Voltar",
    "breadcrumbs.other_tours_in": "Outros passeios em",
    "breadcrumbs.see_all_city": "Ver todos os passeios em",
    "breadcrumbs.more_tours": "Mais passeios de arquitetura",
    "breadcrumbs.no_other_tours_city": "Não há outros passeios programados nesta cidade no momento. Explore outros destinos abaixo.",
    "nav.legal_note": "AVISO LEGAL",
    "nav.architecture_trips": "VIAGENS DE ARQUITETURA",

    // Homepage
    "hero.typography": "TIPOGRAFIA:\nTT INTERPHASES\nMONO",
    "guides.description":
      "Nossos guias são profissionais da área de construção civil: urbanistas, arquitetos, paisagistas, engenheiros… Todos residentes nas cidades de nossos tours e viagens. Não perca a oportunidade de viver esta experiência única onde você desfrutará da experiência e profissionalismo dos nossos guias.",
    events: "Eventos",
    tours: "Tours",

    // Destinations Page
    "destinations.title": "Cidades arquitetônicas, organizadas por arquitetos",
    "destinations.intro":
      "Um índice vivo de cidades onde os nossos arquitetos-guias realizam tours: marcos modernistas canônicos, ícones contemporâneos e joias urbanas escondidas em mais de 90 destinos em todo o mundo.",
    "destinations.search_placeholder": "Pesquisar cidades...",
    "destinations.all_regions": "Todas as regiões",
    "destinations.select_country": "Selecionar país",
    "destinations.no_matches": "Nenhuma cidade corresponde à sua pesquisa",
    "destinations.no_matches_tip": "Tente um nome de cidade diferente ou limpe o filtro de país.",

    // About Page
    "about.eyebrow": "· Sobre Nós",
    "about.title": "Uma agência de viagens curada por arquitetos",
    "about.intro":
      "Artchitectours é a agência de viagens, tours e eventos de referência mundial relacionados à arquitetura e ao planejamento urbano em todo o mundo. Nossos guias são arquitetos atuantes, urbanistas, paisagistas e engenheiros — residentes das cidades que mostram.",
    "stats.collaborators": "Colaboradores",
    "stats.cities": "Cidades",
    "stats.countries": "Países",
    "stats.persons_per_year": "Pessoas por ano",
    "stats.clients": "Clientes",
    "about.heading":
      "Artchitectours é a agência de viagens, tours e eventos de referência mundial relacionados com a arquitetura e o planejamento urbano em todo o mundo.",
    "about.p1":
      "Começamos em 2005 fazendo visitas guiadas com arquitetos em Barcelona e desde então a nossa vocação tem sido expandirmo-nos cobrando novos países e cidades de todo o mundo com os nossos serviços de visitas guiadas feitas por arquitetos, eventos concebidos por arquitetos e viagens focadas na arquitetura.",
    "about.p2":
      "A nossa equipe formada por arquitetos colaboradores locais de todo o mundo trabalha para divulgar a arquitetura, o urbanismo e o design através da sua paixão e conhecimento.",
    "about.p3":
      "Somos uma agência global de viagens e eventos que presta serviços a agentes relacionados com o setor da construção (universidades, empresas privadas, organismos públicos), bem como ao setor de incentivos, turismo e convenções em todo o mundo.",
    "about.p4":
      "Os nossos clientes vêm de diferentes países espalhados por todo o mundo e viajam para outros países do globo.",
    "about.p5_part1":
      "A nossa sede é em Barcelona (Espanha), de onde a nossa equipe de arquitetos irá desenhar e preparar a sua viagem ou evento sob medida, bem como escolher os arquitetos mais adequados para o seu ",
    "about.p5_part2": " focado na arquitetura, dependendo do seu grupo ou destino.",
    "about.p6_part1":
      "Se deseja obter mais informações sobre a Artchitectours, não hesite em contactar-nos em ",
    "about.p6_part2": ".",
    "about.mission_title": "· Nossa missão",
    "about.mission_desc":
      "Tornar as viagens de arquitetura significativas. Cada roteiro é construído com os mesmos critérios que um arquiteto atuante aplicaria em sua própria viagem — com a logística, o acesso e as relações locais de uma agência de viagens completa.",
    "about.keep_updated": "Manter-se atualizado",
    "about.newsletter_title": "· Inscrição na Newsletter",
    "about.newsletter_desc":
      "Inscreva-se no nosso boletim informativo para receber as nossas últimas notícias e atualizações",

    // Contact Page
    "contact.eyebrow": "· Contato",
    "contact.title": "Envie sua ideia de tour arquitetônico",
    "contact.intro":
      "Respondemos em até 48 horas. Envie-nos a cidade, o grupo e as datas — nossa equipe de arquitetos retornará com uma proposta.",
    "contact.reach_us": "Contate-nos",
    "contact.mail": "E-mail",
    "contact.mail_response": "Resposta em 24/48 horas (Seg-Sex)",
    "contact.skype": "Skype",
    "contact.call_center": "Call center",
    "contact.business_hours": "Horário comercial",
    "contact.business_hours_details": "Seg-Sex · 09:30-18:00 (CET)",

    // Form fields & messages
    "form.label.name": "Nome",
    "form.label.firstName": "Nome",
    "form.label.lastName": "Sobrenome",
    "form.label.email": "E-mail",
    "form.label.city": "Cidade",
    "form.label.group": "Tamanho do grupo",
    "form.label.date": "Data preferida",
    "form.label.select_date": "Selecionar data...",
    "form.label.clear_date": "Limpar data",
    "form.label.message": "Sua ideia de tour de arquitetura e mensagem",
    "form.label.language": "Idioma preferido",
    "form.placeholder.language": "Escolha o idioma",
    "form.label.phone": "Telefone",
    "form.label.phone_country": "Prefixo",
    "form.label.destination": "País",
    "form.label.country": "País",
    "form.label.select_country": "Selecione o país",
    "form.label.groupSize": "Tamanho do grupo",
    "form.label.inquiryType": "Tipo de consulta",
    "form.label.newsletter": "Newsletter",
    "form.label.duration": "Duração (horas / dias)",
    "form.label.interests":
      "Interesses (contemporâneo, modernismo, urbanismo, paisagismo, interiores…)",
    "form.label.package": "Pacote (4h / 8h / 2d / 3d)",
    "form.label.preferred_date": "Data preferida",
    "form.label.anything_else": "Mais alguma coisa?",
    "form.status.success": "Mensagem recebida. Responderemos em 24/48h.",
    "form.status.success_title": "Solicitação Enviada com Sucesso",
    "form.status.success_email_sent": "Um e-mail de confirmação com a cópia da sua solicitação foi enviado para",
    "form.status.reply_time_detailed": "Nossa equipe de arquitetos guias revisará seu pedido e responderá com uma proposta personalizada em 24 a 48 horas.",
    "form.status.send_another": "Enviar outra solicitação",
    "form.status.submitting": "Enviando sua mensagem...",
    "form.status.reply_time": "Respondemos em até 24–48 horas.",
    "form.status.news_success": "Obrigado por se inscrever!",
    "form.status.news_success_details":
      "Recebemos sua solicitação de inscrição. Agora você está cadastrado para receber nossa newsletter e atualizações.",
    "form.label.subscribe_newsletter": "Sim, eu quero receber a newsletter da Artchitectours",
    "form.label.consent_prefix": "Li e aceito o",
    "form.label.consent_legal_link": "Aviso Legal e Política de Privacidade",
    "form.label.consent_suffix": "e consinto com o tratamento dos meus dados pessoais para a gestão da minha consulta.",
    "form.label.consent_required": "Você deve aceitar o aviso legal e a política de privacidade para continuar.",
    "form.label.recaptcha_required": "Por favor, complete a verificação do reCAPTCHA.",
    "form.legal.disclaimer": "Responsável: Artchitectours Travel S.L. Finalidade: Gestão de solicitações. Direitos: Acesso, retificação e exclusão em info@artchitectours.com.",
    "form.label.no": "Não",
    "form.placeholder.destination_eg": "ex. Espanha, França, Japão",
    "form.placeholder.inquiry_choose": "Escolha uma opção",
    "form.label.inquiry_news": "Inscrição na Newsletter",
    "form.label.inquiry_package": "Catálogo de tours",
    "form.label.inquiry_tailor": "Tour sob medida",
    "form.label.inquiry_workshop": "Workshop de arquitetura",
    "form.label.inquiry_talk": "Palestra de arquitetura",
    "form.label.inquiry_other": "Outro",
    "form.label.send_subscription": "Enviar inscrição",

    // Events Page
    "events.eyebrow": "· Eventos",
    "events.title": "Eventos de arquitetura, congressos e delegações",
    "events.intro":
      "Somos uma agência de eventos formada por arquitetos, especializada em edificações, arquitetura, urbanismo e design. Coordenamos o lado arquitetônico de seu evento de ponta a ponta: local, rotas temáticas, palestrantes e guias-arquitetos.",
    "events.how_we_work": "Como trabalhamos",
    "events.planning_title": "Planejando um congresso ou uma delegação?",
    "events.talk_team": "Fale com a nossa equipe de eventos",
    "events.reference_images": "Imagens de referência",
    "events.close": "Fechar",
    "events.request_category": "Solicitar esta categoria",

    // Static Tours Sub-Pages
    "tours.popular": "Tours Recomendados",
    "badge.new": "NOVO",
    "tours.tour": "tour",
    "tours.tours": "tours",
    "tours.search_placeholder": "Buscar por nome do tour ou destino...",
    "tours.languages_available": "Idiomas Disponíveis",
    "tours.no_search_results": "Nenhum tour corresponde à sua busca.",
    "tours.featured_itineraries": "Itinerários em Destaque",

    // Talks Page
    "talks.title": "PALESTRAS DE ARQUITETURA",
    "talks.p1":
      "Você quer adicionar um componente de alto valor agregado à sua viagem ou visita guiada de arquitetura, urbanismo ou design?",
    "talks.p2":
      "A nossa equipa procurará na nossa rede local de forma a selecionar o melhor profissional do setor da construção ou do design com garantias de trazer um elevado valor acrescentado ao grupo durante as suas atividades através de uma apresentação profissional.",
    "talks.p3":
      "Apresentações sobre temas concretos sugeridos pelos nossos clientes ou sugeridos pela Artchitectours, realizadas em locais singulares.",
    "talks.p4":
      "Uma palestra ou palestra de introdução por um profissional de arquitetura ou design no início das atividades centrará o grupo no tema pretendido, dará instruções fundamentais e ajudará a tirar o melhor partido da sua visita guiada de arquitetura.",
    "talks.p5":
      "Oferecemos serviço de tradução simultânea, interpretação, etc. para não ter de renunciar ao melhor orador por problemas de idioma.",
    "talks.advise": "e nós o aconselharemos.",

    // Trips Page
    "trips.eyebrow": "· Viagens de Arquitetura",
    "trips.title": "Viagens de arquitetura de vários dias dirigidas por arquitetos",
    "trips.intro":
      "A partir da nossa sede em Barcelona, os nossos arquitetos desenham o seu programa de viagem em espanhol, inglês, francês, português, alemão ou catalão. Como especialistas em destinos, roteiros e viagens de arquitetura, muitos dos nossos roteiros, itinerários e edifícios não fazem parte do circuito turístico habitual.",
    "trips.section_title": "Viagens de arquitetura programadas e sob medida",
    "trips.section_desc":
      "As viagens incluem visitas guiadas a edifícios emblemáticos, encontros com estúdios locais quando possível, transfers, hotéis selecionados sob uma perspectiva arquitetônica e um guia-arquiteto em tempo integral.",
    "trips.plan_button": "Planejar viagem",
    "trips.tailor_button": "Sob medida",
    "trips.tag": "Artchitectours Travel",

    // Workshops Page
    "workshops.title": "WORKSHOPS DE ARQUITETURA",
    "workshops.p1":
      "Workshops educativos de arquitetura para estudantes ou para o público em geral para aprender os fundamentos básicos da arquitetura e captar o foco arquitetônico de cada edifício ou atividade.",
    "workshops.p2":
      "Os workshops são muito úteis como incentivo, motivando o trabalho em equipe, fazendo as pessoas pensarem e colaborarem em uma atividade manual e intelectual que pode ser muito positiva e unir os grupos.",
    "workshops.p3":
      "A arquitetura e o design fazem parte do nosso dia a dia, de modo que os participantes se lembrarão de nossos workshops de arquitetura e design por muito tempo.",
    "workshops.p4":
      "Workshops de arquitetura e workshops para estudantes, projetamos seu workshop em universidades locais de arquitetura e design, desde um mini workshop de 4 horas até cursos de 2-3 dias. Esses workshops colocam os estudantes em contato com os locais, proporcionam uma formação complementar necessária na viagem e, em alguns casos, podem ser validados como créditos de estudo na sua universidade de origem.",
    "workshops.advise": "e nós o informaremos.",

    // Tailor Made Page
    "tailor.title": "TOURS SOB MEDIDA",
    "tailor.p1":
      "Explique-nos a ideia ou objetivo que deseja alcançar ao realizar a visita guiada com nosso guia-arquiteto dependendo da cidade para onde viaja e criaremos visitas sob medida de acordo com o tempo disponível para a visita guiada de arquitetura ou design.",
    "tailor.p2":
      "Caso tenha interesse, podemos organizar visitas ao interior de edifícios públicos ou privados nos quais alguém viajando por conta própria não conseguiria visitar sem a ajuda da Artchitectours.",
    "tailor.p3":
      "Nossos tours sob medida de arquitetura e visitas guiadas de design são cuidadosamente planejados para se adaptarem a cada grupo em particular: desde a atribuição do guia de arquitetura adequado até as pausas para descanso, o tipo de transporte, etc.",
    "tailor.p4":
      "Como agência de viagens oferecemos restaurantes, transporte, ingressos, extras, hotéis... para fazer da sua visita guiada uma experiência sensorial completa.",
    "tailor.competition_title": "Suporte para concursos de arquitetura",
    "tailor.competition_p":
      "Caso esteja planejando um concurso de arquitetura, uma boa ideia é explorar e estudar o terreno e os tópicos relevantes envolvidos durante os trabalhos preparatórios. Contate-nos e nós o apoiaremos.",
    "tailor.form_title": "Projetar meu tour sob medida",
    "tailor.submit": "Solicitar proposta",

    // Packages Page
    "packages.heading": "CATÁLOGO DE TOURS",
    "packages.eyebrow": "· Catálogo de Tours",
    "packages.title": "Tours de arquitetura de 4 horas, 8 horas, 2 dias e 3 dias",
    "packages.intro":
      "Nosso catálogo de tours de arquitetura conta com roteiros cuidadosamente projetados de duração e rota fixas — geralmente 4 ou 8 horas, mas ao conectar diferentes visitas podem se estender por dois ou três dias. Deixe que nossos arquitetos o aconselhem sobre como aproveitar ao máximo sua visita guiada em cada cidade.",
    "packages.example_tour": "Tour de exemplo: ver um itinerário completo",
    "packages.form_title": "Reservar um tour do catálogo",
    "packages.submit": "Solicitar tour do catálogo",

    // Reviews Page
    "reviews.eyebrow": "· Avaliações",
    "reviews.title": "O que dizem os nossos viajantes",
    "reviews.intro":
      "Uma seleção de avaliações recentes de nossos tours de arquitetura pelo mundo.",

    // Newsletter Page
    "newsletter.eyebrow": "· Boletim",
    "newsletter.title": "Inscreva-se no nosso boletim informativo",
    "newsletter.intro":
      "Inscreva-se no nosso boletim informativo para receber as nossas últimas notícias e atualizações",

    // Footer More Info
    "footer.more_info": "Mais Informações",
    "footer.less_info": "Menos Informações",
    "footer.legal_note": "Aviso Legal",
    "footer.hero_eyebrow": "Tours de Arquitetura sob Medida",
    "footer.hero_title": "Planejando um grupo, viagem corporativa ou roteiro sob medida?",
    "footer.hero_desc":
      "Nossos arquitetos consultores de viagens auxiliam em visitas privadas sob medida, grupos universitários e planejamento de rotas personalizadas.",
    "footer.whatsapp_chat": "Chat WhatsApp",
    "footer.inquire_now": "Consultar Agora",
    "footer.reviews_verified": "Mais de 250 Avaliações Verificadas no Google",
    "footer.license_title": "Licença GC-002148",
    "footer.license_desc": "Agência Oficial Registrada",
    "footer.security_title": "Segurança SSL de 256 bits",
    "footer.security_desc": "Pagamento Seguro PCI-DSS Nível 1",
    "footer.sustainability_title": "100% Neutro em Carbono",
    "footer.sustainability_desc": "Reflorestamento Verificado",
    "footer.col1_title": "Sede Central",
    "footer.col1_desc":
      "Artchitectours é uma agência de viagens internacional licenciada que cria tours especializados de arquitetura conduzidos por arquitetos atuantes em todo o mundo.",
    "footer.col1_hours": "Seg – Sex: 09:30 – 18:00 CET",
    "footer.col2_title": "Tours Especializados",
    "footer.all_tours": "Todos os Tours Guiados",
    "footer.destinations": "Todos os Destinos",
    "footer.col3_title": "Serviços e Planejamento",
    "footer.events": "Eventos de Arquitetura",
    "footer.trips": "Viagens de Estudo de Arquitetura",
    "footer.col4_title": "Padrões Globais",
    "footer.unicef_title": "Parceiro Corporativo da UNICEF",
    "footer.unicef_desc":
      "Apoiando o bem-estar infantil e iniciativas de viagens educativas sustentáveis internacionalmente.",
    "footer.guides_title": "Guias Arquitetos Titulados",
    "footer.guides_desc":
      "Cada tour é elaborado e conduzido exclusivamente por arquitetos locais atuantes em cada cidade.",
    "footer.payment_title": "Pagamento e Faturamento",
    "footer.payment_desc":
      "Cartões de crédito, PayPal, transferências bancárias e faturamento corporativo disponíveis.",
    "footer.accepted_payments": "Pagamentos Aceitos:",
    "footer.follow_us": "Siga-nos:",

    // Events
    "events.title": "Eventos de Arquitetura e Apoio a Congressos",
    "events.intro_p1": "Organizamos eventos profissionais de arquitetura — congressos, rotas temáticas, visitas guiadas e palestras — adaptados à sua organização.",
    "events.intro_p2": "Nossos arquitetos-guias cuidam de palestrantes, itinerários, serviços e buffet para que você possa focar nos objetivos do seu evento.",
    "events.gallery_eyebrow": "· GALERIA DE EVENTOS",
    "events.gallery_heading": "De nossos congressos e eventos de arquitetura",
    "events.select_timeline": "Selecione um ponto na linha do tempo para ver detalhes",

    // CSR
    "csr.eyebrow": "RSE",
    "csr.title": "Responsabilidade Social Corporativa",
    "csr.intro": "Reconhecemos o profundo impacto das viagens e da arquitetura nas comunidades locais e no meio ambiente.",
    "csr.initiatives_title": "Nossas Iniciativas de RSE",
    "csr.unicef_tab_title": "UNICEF · Pymes Amigas",
    "csr.unicef_partner_since": "Parceiro desde 2021",
    "csr.co2_tab_title": "Compensação de CO2 · Sustentabilidade",
    "csr.co2_tab_subtitle": "Compensando emissões de viagens",
    "csr.unicef_p1": "Desde 2021, a Artchitectours faz parte do programa Pymes Amigas da UNICEF — uma iniciativa voltada a pequenas e médias empresas, associações profissionais e outros grupos do setor privado comprometidos com a infância e o desenvolvimento sustentável. Contribuímos com uma doação anual para o programa \"Multiplica por la Infancia\" da UNICEF Espanha, que reúne aportes para multiplicar seu impacto.",
    "csr.unicef_p2": "As entidades do Multiplica doam para o Escolas para a África, uma iniciativa fundada em 2004 com a Fundação Nelson Mandela e a Fundação Peter Krämer para construir escolas amigas das crianças — espaços seguros que unem educação ao acesso a água, saúde, alimentação e saneamento.",
    "csr.unicef_stat1_label": "Crianças alcançadas desde 2005",
    "csr.unicef_stat2_label": "Países africanos, com foco em crianças com deficiência",
    "csr.unicef_caption": "O CEO da Artchitectours, Sr. Jordi Puig, com a Membro do Conselho Curador do Comitê Espanhol da UNICEF, Sra. Anna Folch.",
    "csr.co2_p1": "Nosso compromisso com o meio ambiente é uma prioridade que orienta todas as nossas ações. Por meio de nossa parceria com a Sustainable Travel International (STI) — organização que conecta viajantes e empresas a projetos verificados de compensação de carbono desde 2002 — compensamos 100% das emissões de CO₂ geradas por nossas viagens, investindo em projetos internacionais auditados que protegem ecossistemas vulneráveis e incentivam energias renováveis.",
    "csr.table_trip": "Viagem",
    "csr.table_days": "Dias",
    "csr.table_offset": "Compensação CO₂",
    "csr.co2_projects_title": "Projetos que ajudamos a apoiar",

    // Homepage
    "home.hero_title": "Descubra Cidades\natravés da Arquitetura",
    "home.hero_subtitle": "Tours privados de arquitetura, eventos, palestras e workshops liderados por arquitetos locais.",
    "home.destinations_title": "Tours de Arquitetura nas Cidades Mais Vanguardistas do Mundo",
    "home.destinations_intro": "Cada itinerário é construído em torno dos edifícios, não de roteiros turísticos convencionais. Nossos tours de arquitetura são guiados por arquitetos locais que conhecem a história do design de cada cidade, os projetos atuais e os estúdios imperdíveis — das habitações modernistas de Copenhague à arquitetura residencial experimental de Tóquio.",
    "home.services_title": "Tours Guiados de Arquitetura, Eventos e Viagens Corporativas",
    "home.services_intro": "Quer viaje sozinho, planeje uma viagem de estudos para sua equipe ou organize um congresso, projetamos viagens com foco em arquitetura de acordo com os interesses do seu grupo — tours públicos, eventos privados e viagens corporativas totalmente gerenciadas.",
    "home.events_talks_title": "Eventos de Arquitetura e Palestras Guiadas",
    "home.study_trips_title": "Viagens de Estudo Corporativas",
    "home.study_trips_desc": "Organize sua viagem de estudos para atualizar sua equipe ou como incentivo para clientes ou fornecedores. Adaptamos os conteúdos aos interesses da sua empresa ou instituição. Confie o sucesso de suas viagens aos nossos profissionais e obtenha o melhor aproveitamento do seu orçamento.",
    "home.congresses_title": "Congressos e Viagens em Grupo",
    "home.congresses_desc": "Como especialistas em arquitetura, encontraremos o melhor local para o seu congresso, hotéis com foco em design e arquitetura, as atividades temáticas mais adequadas para o seu grupo, os melhores palestrantes, rotas, guias-arquitetos, serviços e buffet.",
    "home.stories_title": "Avaliações de Viajantes, Instagram e Histórias de Arquitetura",
    "home.stories_intro": "Veja o que outros viajantes dizem sobre viajar com arquitetos locais, acompanhe no Instagram e leia nossas últimas histórias sobre arquitetura e viagens ao redor do mundo.",
    "home.faq_title": "Perguntas Frequentes",
    "home.instagram": "Instagram",
    "nav.trips": "Viagens",

    "faq.q1": "O que é um tour de arquitetura?",
    "faq.a1": "Um tour de arquitetura é uma visita guiada focada nos edifícios, no desenho urbano e na história arquitetônica de uma cidade, conduzida por um arquiteto local profissional.",
    "faq.q2": "Quem lidera os tours da Artchitectours?",
    "faq.a2": "Nossos tours são conduzidos por arquitetos locais, urbanistas, professores e designers que vivem e trabalham na cidade que você visita.",
    "faq.q3": "Quem pode participar de um tour de arquitetura?",
    "faq.a3": "Nossos tours estão abertos a qualquer pessoa interessada em arquitetura, design e urbanismo. Não é necessária experiência profissional prévia.",
    "faq.q4": "Em quais cidades vocês oferecem tours de arquitetura?",
    "faq.a4": "Realizamos tours de arquitetura nas principais cidades do mundo com novos destinos adicionados regularmente. Confira nossa lista de destinos.",
    "faq.q5": "Vocês oferecem tours programados?",
    "faq.a5": "Não. Todos os nossos tours são privados e personalizados de acordo com os interesses, horário e nível de cada cliente.",
    "faq.q6": "Como faço para reservar um tour de arquitetura?",
    "faq.a6": "Explore nossa página de tours para ver os itinerários atuais ou entre em contato diretamente para planejar uma viagem personalizada.",
    "faq.q7": "Por que escolher um tour de arquitetura?",
    "faq.a7": "Um tour de arquitetura oferece uma maneira diferente de descobrir e compreender a cidade através de seus edifícios, espaços e histórias por trás de cada projeto.",
    "faq.q8": "Em quais idiomas os tours estão disponíveis?",
    "faq.a8": "Os idiomas disponíveis dependem do destino e da disponibilidade de nossos guías locais.\n\nOferecemos tours em diversos idiomas. Fale conosco se tiver uma solicitação específica.",
  },
  CAT: {
    // Navigation
    "nav.contact": "CONTACTE",
    "nav.about": "QUI SOM",
    "nav.events": "ESDEVENIMENTS",
    "nav.tours": "TOURS",
    "nav.destinations": "DESTINACIONS",
    "nav.blog": "BLOG",
    "nav.newsletter": "BUTLLETÍ ·",
    "nav.reviews": "OPINIONS ·",
    "nav.csr": "RSC ·",
    "tours.tailor_made_badge": "TOURS A MIDA",
    "tours.tailor_made_desc":
      "Cada projecte, grup i viatge és únic. Comparteix els teus interessos, objectius o el propòsit de la teva visita i crearem un tour d'arquitectura o disseny a mida amb un dels nostres arquitectes locals experts. Cada itinerari s'adapta als teus objectius, ajudant-te a aprofitar al màxim el teu temps.",
    "tours.packages_badge": "CATÀLEG DE TOURS",
    "tours.packages_desc":
      "Els nostres tours d'arquitectura estàndard compten amb itineraris acuradament dissenyats amb rutes i durades fixes, oferint una introducció ideal als aspectes més destacats de cada destinació. Dirigits per arquitectes locals experts, els tours solen durar 4 o 8 hores, com l'opció de combinar itineraris en programes de diversos dies.",
    "tours.workshops_badge": "TALLERS",
    "tours.workshops_desc":
      "Els nostres tallers d'arquitectura estan dissenyats per a estudiants, professionals i qualsevol persona interessada en l'arquitectura i el disseny. Combinant activitats pràctiques amb orientació experta, exploren els principis de l'arquitectura alhora que fomenten la creativitat, el pensament crític i una comprensió més profunda dels edificis, espais i ciutats que visiten els participants.",
    "tours.talks_badge": "XERRADES D'ARQUITECTURA",
    "tours.talks_desc":
      "Millora el teu viatge d'arquitectura, urbanismo o disseny amb una xerrada exclusiva d'un arquitecte, dissenyador o expert local del sector. Adaptades als interessos del teu grup i realitzades en llocs singulars, aquestes sessions ofereixen informació valuosa que enriqueix la teva experiència. També es pot organitzar interpretació i traducció simultània si cal.",
    "tours.page_title": "Tours d'arquitectura guiats en més de 90 ciutats",
    "tours.page_intro":
      "Un catàleg mundial de rutes dirigides per arquitectes: icones contemporànies, patrimoni modernista, passejos urbans i itineraris centrats en el disseny.",
    "tours.latest_news": "Últimes notícies de tours",
    "tours.duration": "Durada",
    "tours.group_size": "Mida del grup",
    "tours.customizable": "Personalitzable",
    "tours.languages_available": "Idiomes disponibles",
    "tours.tour_highlights": "Punts destacats del tour",
    "tours.description": "Descripció",
    "tours.book_this_tour": "Reservar aquest tour",
    "tours.request_tour_email": "Sol·licitar tour per correu electrònic",
    "tours.loading_details": "Carregant detalls del tour...",
    "tours.not_found": "Tour no trobat",
    "tours.back_to_tours": "Tornar als tours",
    "tours.exclusive_title": "Tours d'arquitectura exclusius i privats",
    "tours.exclusive_p1":
      "Els nostres tours amb arquitectes són privats i personalitzats per a cada client. No oferim tours programats.",
    "tours.exclusive_p2":
      "Els itineraris proposats són idees de rutes a cada ciutat; personalitzarem tot segons les teves preferències i interessos.",
    "tours.exclusive_p3":
      "Et preguem que ens avisis amb antelació, ja que no podem atendre peticions d'última hora. Això ens permet planificar acuradament i oferir la millor experiència possible.",
    "tours.exclusive_p4":
      "Posa't en contacte amb nosaltres per sol·licitar un pressupost per al teu tour individual o per al teu grup.",
    "common.yes": "Sí",
    "common.no": "No",
    "common.day": "Dia",
    "common.days": "Dies",
    "common.hours": "Hores",
    "blog.title": "BLOG ·",
    "blog.intro":
      "Explora l'arquitectura, el disseny, les ciutats i els viatges a través d'articles d'experts, històries inspiradores i perspectives úniques de tot el món.",
    "blog.read_article": "Llegir article",

    // UI Common
    choose_language: "Tria el teu idioma",
    all_rights_reserved: "Tots els drets reservats",
    default_marquee:
      "PLANIFICA EL TEU ANY DE TOURS D'ARQUITECTURA · RESERVA LA TEVA PLAÇA ARA · COMENÇA A DESCOBRIR ·",
    home_marquee:
      "AGÈNCIA DE VIATGES EXPERTA EN TOURS D'ARQUITECTURA · COMISSARIADA PER ARQUITECTES · ENFOCAMENT EN ARQUITECTURA, URBANISME I DISSENY · VIATJA : VIU L'ARQUITECTURA ·",
    read_more: "Llegir més",
    contact_us: "Contacta'ns",
    send_message: "Enviar missatge",
    clear: "Netejar",
    city: "ciutat",
    cities: "ciutats",
    found: "trobades",
    "breadcrumbs.home": "Inici",
    "breadcrumbs.back": "Tornar",
    "breadcrumbs.other_tours_in": "Altres tours a",
    "breadcrumbs.see_all_city": "Veure tots els tours a",
    "breadcrumbs.more_tours": "Més tours d'arquitectura",
    "breadcrumbs.no_other_tours_city": "No hi ha altres tours programats actualment en aquesta ciutat. Explora altres destinacions d'arquitectura a continuació.",
    "nav.legal_note": "AVÍS LEGAL",
    "nav.architecture_trips": "VIATGES D'ARQUITECTURA",

    // Homepage
    "hero.typography": "TIPOGRAFIA:\nTT INTERPHASES\nMONO",
    "guides.description":
      "Els nostres guies són professionals de l'àmbit de la construcció: urbanistes, arquitectes, paisatgistes, enginyers… Tots ells residents a les ciutats dels nostres tours i viatges. No perdis l'oportunitat de viure aquesta experiència única on gaudiràs de l'experiència i professionalitat dels nostres guies.",
    events: "Esdeveniments",
    tours: "Tours",

    // Destinations Page
    "destinations.title": "Ciutats arquitectòniques, comissariades per arquitectes",
    "destinations.intro":
      "Un índex viu de ciutats on els nostres arquitectes-guies realitzen tours: fites modernistes canòniques, icones contemporànies i joies urbanes amagades a més de 90 destinacions a tot el món.",
    "destinations.search_placeholder": "Cercar ciutats...",
    "destinations.all_regions": "Totes les regions",
    "destinations.select_country": "Seleccionar país",
    "destinations.no_matches": "Cap ciutat coincideix amb la teva cerca",
    "destinations.no_matches_tip": "Prova amb un altre nom de ciutat o neteja el filtre de país.",

    // About Page
    "about.eyebrow": "· Sobre Nosaltres",
    "about.title": "Una agència de viatges comissariada per arquitectes",
    "about.intro":
      "Artchitectours és l'agència de viatges, tours i esdeveniments de referència mundial relacionats amb l'arquitectura i l'urbanisme a tot el món. Els nostres guies són arquitectes en exercici, urbanistes, paisatgistes i enginyers — residents de les ciutats que mostren.",
    "stats.collaborators": "Col·laboradors",
    "stats.cities": "Ciutats",
    "stats.countries": "Països",
    "stats.persons_per_year": "Persones per any",
    "stats.clients": "Clients",
    "about.heading":
      "Artchitectours és l'agència de viatges, tours i esdeveniments de referència mundial relacionats amb l'arquitectura i l'urbanisme a tot el món.",
    "about.p1":
      "Vam començar el 2005 fent visites guiades amb arquitectes a Barcelona i des de llavors la nostra vocació ha estat expandir-nos cobrint nous països i ciutats de tot el món com els nostres serveis de visites guiades fetes per arquitectes, esdeveniments dissenyats per arquitectes i viatges enfocats en l'arquitectura.",
    "about.p2":
      "El nostre equip format per arquitectes col·laboradors locals de tot el món treballa per difondre l'arquitectura, l'urbanisme i el disseny a través de la seva passió i coneixement.",
    "about.p3":
      "Som una agència global de viatges i esdeveniments que dóna serveis a agents relacionats amb el sector de la construcció (universitats, empreses privades, organismes públics), així com al sector d'incentius, turisme i convencions a tot el món.",
    "about.p4":
      "Els nostres clients provenen de diferents països repartits per tot el món i viatgen a altres països de la terra.",
    "about.p5_part1":
      "La nostra seu central és a Barcelona (Espanya), des d'on el nostre equip d'arquitectes dissenyarà i prepararà el vostre viatge o esdeveniment a mida, així com triarà els arquitectes més adequats per al vostre ",
    "about.p5_part2": " enfocat en l'arquitectura, depenent del vostre grup o destinació.",
    "about.p6_part1":
      "Si voleu tenir més informació sobre Artchitectours, no dubteu a posar-vos en contacte amb nosaltres a ",
    "about.p6_part2": ".",
    "about.mission_title": "· La nostra missió",
    "about.mission_desc":
      "Fer que els viatges d'arquitectura tinguin sentit. Cada ruta està construïda amb els mateixos criteris que un arquitecte en exercici aplicaria en el seu propi viatge, amb la logística, l'accés i les relacions locals d'una agència de viatges completa.",
    "about.keep_updated": "Mantenir-se actualitzat",
    "about.newsletter_title": "· Subscripció al Butlletí",
    "about.newsletter_desc":
      "Subscriu-te al nostre butlletí per rebre les nostres últimes notícies i actualitzacions",

    // Contact Page
    "contact.eyebrow": "· Contacte",
    "contact.title": "Explica'ns la teva idea de viatge arquitectònic",
    "contact.intro":
      "Responem en menys de 48 hores. Envia'ns la ciutat, el grup i les dates — el nostre equip d'arquitectes et respondrà amb una proposta.",
    "contact.reach_us": "Troba'ns",
    "contact.mail": "Correu",
    "contact.mail_response": "Resposta en 24/48 hores (Dll-Div)",
    "contact.skype": "Skype",
    "contact.call_center": "Call center",
    "contact.business_hours": "Horari comercial",
    "contact.business_hours_details": "Dll-Div · 09:30-18:00 (CET)",

    // Form fields & messages
    "form.label.name": "Nom",
    "form.label.firstName": "Nom",
    "form.label.lastName": "Cognoms",
    "form.label.email": "Correu electrònic",
    "form.label.city": "Ciutat",
    "form.label.group": "Mida del grup",
    "form.label.date": "Data preferida",
    "form.label.select_date": "Seleccionar data...",
    "form.label.clear_date": "Esborrar data",
    "form.label.message": "La teva idea de tour d'arquitectura i missatge",
    "form.label.language": "Idioma preferit",
    "form.placeholder.language": "Tria idioma",
    "form.label.phone": "Telèfon",
    "form.label.phone_country": "Prefix",
    "form.label.destination": "País",
    "form.label.country": "País",
    "form.label.select_country": "Selecciona país",
    "form.label.groupSize": "Mida del grup",
    "form.label.inquiryType": "Tipus de consulta",
    "form.label.newsletter": "Newsletter",
    "form.label.duration": "Durada (hores / dies)",
    "form.label.interests":
      "Interessos (contemporani, modernisme, urbanisme, paisagisme, interiors…)",
    "form.label.package": "Paquet (4h / 8h / 2d / 3d)",
    "form.label.preferred_date": "Data preferida",
    "form.label.anything_else": "Alguna cosa més?",
    "form.status.success": "Missatge rebut. Respondrem en 24/48h.",
    "form.status.success_title": "Sol·licitud Enviada amb Èxit",
    "form.status.success_email_sent": "S'ha enviat un correu de confirmació amb la còpia de la teva sol·licitud a",
    "form.status.reply_time_detailed": "El nostre equip d'arquitectes guia revisarà la teva sol·licitud i et respondrà amb una proposta personalitzada en 24 a 48 hores.",
    "form.status.send_another": "Enviar una altra sol·licitud",
    "form.status.submitting": "Enviant el teu missatge...",
    "form.status.reply_time": "Respondrem en un termini de 24 a 48 hores.",
    "form.status.news_success": "Gràcies per subscriure't!",
    "form.status.news_success_details":
      "Hem rebut la teva sol·licitud de subscripció. Ja estàs registrat per rebre la nostra newsletter i novetats.",
    "form.label.subscribe_newsletter": "Sí, vull rebre la newsletter d'Artchitectours",
    "form.label.consent_prefix": "He llegit i accepto l'",
    "form.label.consent_legal_link": "Avís Legal i Política de Privadesa",
    "form.label.consent_suffix": "i consento el tractament de les meves dades personals per a la gestió de la meva consulta.",
    "form.label.consent_required": "Has d'acceptar l'avís legal i la política de privadesa per enviar.",
    "form.label.recaptcha_required": "Si us plau, completa la verificació de reCAPTCHA.",
    "form.legal.disclaimer": "Responsable: Artchitectours Travel S.L. Finalitat: Atendre la vostra consulta. Drets: Accés, rectificació i supressió a info@artchitectours.com.",
    "form.label.no": "No",
    "form.placeholder.destination_eg": "ex. Espanya, França, Japó",
    "form.placeholder.inquiry_choose": "Tria una opció",
    "form.label.inquiry_news": "Subscripció a la Newsletter",
    "form.label.inquiry_package": "Catàleg de tours",
    "form.label.inquiry_tailor": "Tour a mida",
    "form.label.inquiry_workshop": "Taller d'arquitectura",
    "form.label.inquiry_talk": "Xerrada d'arquitectura",
    "form.label.inquiry_other": "Altre",
    "form.label.send_subscription": "Enviar subscripció",

    // Events Page
    "events.eyebrow": "· Esdeveniments",
    "events.title": "Esdeveniments d'arquitectura, congressos i delegacions",
    "events.intro":
      "Som una agència d'esdeveniments formada per arquitectes, especialitzats en edificació, arquitectura, urbanisme i disseny. Coordinem l'aspecte arquitectònic del vostre esdeveniment de principi a fi: espai, rutes temàtiques, ponents i arquitectes guia.",
    "events.how_we_work": "Com treballem",
    "events.planning_title": "Planifica un congrés o una delegació?",
    "events.talk_team": "Parli amb el nostre equip d'esdeveniments",
    "events.reference_images": "Imatges de referència",
    "events.close": "Tancar",
    "events.request_category": "Sol·licitar aquesta categoria",

    // Static Tours Sub-Pages
    "tours.popular": "Tours Recomanats",
    "badge.new": "NOU",
    "tours.tour": "tour",
    "tours.tours": "tours",
    "tours.search_placeholder": "Cercar per nom de tour o destinació...",
    "tours.languages_available": "Idiomes Disponibles",
    "tours.no_search_results": "Cap tour coincideix amb la vostra cerca.",
    "tours.featured_itineraries": "Itineraris Destacats",

    // Talks Page
    "talks.title": "XERRADES D'ARQUITECTURA",
    "talks.p1":
      "Vols afegir un component d'alt valor afegit al teu viatge o visita guiada d'arquitectura, urbanisme o disseny?",
    "talks.p2":
      "El nostre equip cercarà a la nostra xarxa local per tal de seleccionar el millor professional del sector de la construcció o del disseny amb garanties d'aportar un gran valor afegit al grup durant les seves activitats mitjançant una presentació professional.",
    "talks.p3":
      "Presentacions sobre temes concrets suggerits pels nostres clients o per Artchitectours, realitzades en llocs singulars.",
    "talks.p4":
      "Una presentació o xerrada introductoria a càrrec d'un professional de l'arquitectura o del disseny a l'inici de les activitats centrarà el grup en el tema desitjat, donarà indicacions clau i ajudarà a treure el millor partit de la vostra visita guiada d'arquitectura.",
    "talks.p5":
      "Oferim servei de traducció simultània, interpretació, etc. per no haver de renunciar al millor ponent per problemes d'idioma.",
    "talks.advise": "i us assessorarem.",

    // Trips Page
    "trips.eyebrow": "· Viatges d'Arquitectura",
    "trips.title": "Viatges d'arquitectura de diversos dies dirigits per arquitectes",
    "trips.intro":
      "Des de la nostra seu a Barcelona, els nostres arquitectes dissenyen el vostre programa de viatge en espanyol, anglès, francès, portuguès, alemany o català. Com a experts en destinacions, rutes i viatges d'arquitectura, moltes de les nostres rutes, itineraris i edificis no formen part del circuit turístic habitual.",
    "trips.section_title": "Viatges d'arquitectura programats i a mida",
    "trips.section_desc":
      "Els viatges inclouen visites guiades a edificis emblemàtics, trobades amb estudis locals quan és possible, trasllats, hotels seleccionats sota una perspectiva arquitectònica i un guia-arquitecte a temps complet.",
    "trips.plan_button": "Planificar viatge",
    "trips.tailor_button": "A mida",
    "trips.tag": "Artchitectours Travel",

    // Workshops Page
    "workshops.title": "TALLERS D'ARQUITECTURA",
    "workshops.p1":
      "Tallers educatius d'arquitectura per a estudiants o per al públic en general per aprendre els fonaments bàsics de l'arquitectura i captar l'enfocament arquitectònic de cada edifici o activitat.",
    "workshops.p2":
      "Els tallers son molt útils com a incentiu, motivant el treball en equip, fent pensar i col·laborar les persones en una activitat manual i intel·lectual que pot ser molt positiva i fer que els grups s'uneixin.",
    "workshops.p3":
      "L'arquitectura i el disseny formen part de la nostra vida quotidiana, per la qual cosa els participants recordaran els nostres tallers d'arquitectura i disseny durant molt de temps.",
    "workshops.p4":
      "Tallers d'arquitectura i tallers per a estudiants, dissenyem el vostre taller en universitats locals d'arquitectura i disseny, des d'un mini taller de 4 hores fins a cursos de 2-3 dies. Aquests tallers posen els estudiants en contacte amb els locals, els proporcionen una formació complementària necessària en el viatge i, en alguns casos, poden ser convalidats com a crèdits d'estudi a la seva universitat d'origen.",
    "workshops.advise": "i us informarem.",

    // Tailor Made Page
    "tailor.title": "TOURS A MIDA",
    "tailor.p1":
      "Explica'ns la idea o objectiu que vols aconseguir realitzant la visita guiada amb el nostre guia arquitecte depenent de la ciutat on viatgis i crearem visites a mida en funció del temps disponible per a la visita guiada d'arquitectura o disseny.",
    "tailor.p2":
      "En cas d'estar interessat, podem organitzar visites a l'interior d'edificis públics o privats on algú que viatgés pel seu compte no podria entrar sense l'ajuda d'Artchitectours.",
    "tailor.p3":
      "Els nostres tours a mida d'arquitectura i visites guiades de disseny estan curosament planificats per adaptar-se a cada grup en particular: des de l'assignació del guia d'arquitectura adequat fins als descansos, el tipus de transport, etc.",
    "tailor.p4":
      "Com a agència de viatges oferim restaurants, transport, entrades, extras, hotels... per fer de la vostra visita guiada una experiència completa per als sentits.",
    "tailor.competition_title": "Suport a concursos d'arquitectura",
    "tailor.competition_p":
      "En cas de planificar un concurso d'arquitectura, una bona idea és explorar i estudiar el terreny i els temes rellevants implicats durant els treballs preparatoris. Contacta'ns i et donarem suport.",
    "tailor.form_title": "Dissenyar el meu tour a mida",
    "tailor.submit": "Sol·licitar proposta",

    // Packages Page
    "packages.heading": "CATÀLEG DE TOURS",
    "packages.eyebrow": "· Catàleg de Tours",
    "packages.title": "Tours d'arquitectura de 4 hores, 8 hores, 2 dies i 3 dies",
    "packages.intro":
      "El nostre catàleg de visites d'arquitectura inclou itineraris acuradament dissenyats amb una durada i ruta fixes — normalment de 4 o 8 hores, de manera que connectant diferents visites es poden ampliar a dos o tres dies. Deixeu que els nostres arquitectes us assessorin sobre com aprofitar al màxim la vostra visita guiada a cada ciutat.",
    "packages.example_tour": "Tour d'exemple: veure un itinerari complet",
    "packages.form_title": "Reservar un tour del catàleg",
    "packages.submit": "Sol·licitar tour del catàleg",

    // Reviews Page
    "reviews.eyebrow": "· Opinions",
    "reviews.title": "El que diuen els nostres viatgers",
    "reviews.intro": "Una selecció d'opinions recents dels nostres viatges d'arquitectura pel món.",

    // Newsletter Page
    "newsletter.eyebrow": "· Butlletí",
    "newsletter.title": "Subscriu-te al nostre butlletí",
    "newsletter.intro":
      "Subscriu-te al nostre butlletí per rebre les nostres últimes notícies i actualitzacions",

    // Footer More Info
    "footer.more_info": "Més Informació",
    "footer.less_info": "Menys Informació",
    "footer.legal_note": "Avís Legal",
    "footer.hero_eyebrow": "Tours d'Arquitectura a Mida",
    "footer.hero_title": "Planeges un grup, viatge corporatiu o itinerari a mida?",
    "footer.hero_desc":
      "Els nostres arquitectes assessors de viatges t'ajuden amb visites privades a mida, grups universitaris i planificació de rutes personalitzades.",
    "footer.whatsapp_chat": "Xat WhatsApp",
    "footer.inquire_now": "Consultar Ara",
    "footer.reviews_verified": "Més de 250 Ressenyes Verificades a Google",
    "footer.license_title": "Llicència GC-002148",
    "footer.license_desc": "Agència Oficial Registrada",
    "footer.security_title": "Seguretat SSL de 256 bits",
    "footer.security_desc": "Pagament Segur PCI-DSS Nivell 1",
    "footer.sustainability_title": "100% Neutre en Carboni",
    "footer.sustainability_desc": "Reforestació Verificada",
    "footer.col1_title": "Seu Central",
    "footer.col1_desc":
      "Artchitectours és una agència de viatges internacional amb llicència oficial que dissenya tours d'arquitectura especialitzats guiats per arquitectes en actiu a tot el món.",
    "footer.col1_hours": "Dl – Dv: 09:30 – 18:00 CET",
    "footer.col2_title": "Tours Especialitzats",
    "footer.all_tours": "Tots els Tours Guiats",
    "footer.destinations": "Totes les Destinacions",
    "footer.col3_title": "Serveis i Planificació",
    "footer.events": "Esdeveniments d'Arquitectura",
    "footer.trips": "Viatges d'Estudis d'Arquitectura",
    "footer.col4_title": "Compromís Global",
    "footer.unicef_title": "Soci Corporatiu d'UNICEF",
    "footer.unicef_desc":
      "Donant suport al benestar infantil i a iniciatives de viatges educatius sostenibles internacionalment.",
    "footer.guides_title": "Guies Arquitectes Titulats",
    "footer.guides_desc":
      "Cada tour està dissenyat i guiat exclusivament per arquitectes locals en actiu a cada ciutat.",
    "footer.payment_title": "Pagament i Facturació",
    "footer.payment_desc":
      "Targetes de crèdit, PayPal, transferències bancàries i facturació per a empreses disponibles.",
    "footer.accepted_payments": "Pagaments Acceptats:",
    "footer.follow_us": "Segueix-nos:",

    // Events
    "events.title": "Esdeveniments d'Arquitectura i Suport a Congressos",
    "events.intro_p1": "Organitzem esdeveniments professionals d'arquitectura: congressos, rutes temàtiques, visites guiades i xerrades adaptades a la vostra organització.",
    "events.intro_p2": "Els nostres arquitectes-guies gestionen ponents, itineraris, serveis i càtering perquè pugueu centrar-vos en els objectius del vostre esdeveniment.",
    "events.gallery_eyebrow": "· GALERIA D'ESDEVENIMENTS",
    "events.gallery_heading": "Dels nostres congressos i esdeveniments d'arquitectura",
    "events.select_timeline": "Seleccioneu un punt cronològic per veure detalls",

    // CSR
    "csr.eyebrow": "RSC",
    "csr.title": "Responsabilitat Social Corporativa",
    "csr.intro": "Reconeixem el profund impacte dels viatges i de l'arquitectura en les comunitats locals i el medi ambient.",
    "csr.initiatives_title": "Les Nostres Iniciatives de RSC",
    "csr.unicef_tab_title": "UNICEF · Pimes Amigues",
    "csr.unicef_partner_since": "Soci des de 2021",
    "csr.co2_tab_title": "Compensació de CO2 · Sostenibilitat",
    "csr.co2_tab_subtitle": "Compensant les emissions dels viatges",
    "csr.unicef_p1": "Des del 2021, Artchitectours forma part del programa Pimes Amigues d'UNICEF, una iniciativa adreçada a petites i mitjanes empreses, col·legis professionals i altres col·lectius del sector privat compromesos amb la infància i el desenvolupament sostenible. Contribuïm amb una donació anual al programa \"Multiplica per la Infància\" d'UNICEF Espanya, que agrupa aportacions per multiplicar el seu impacte.",
    "csr.unicef_p2": "Les entitats de Multiplica donen a Escoles per a l'Àfrica, iniciativa fundada el 2004 amb la Fundació Nelson Mandela i la Fundació Peter Krämer per construir escoles amigues de la infància: espais segurs que uneixen educació amb accés a aigua, salut, alimentació i sanejament.",
    "csr.unicef_stat1_label": "Infants beneficiats des de 2005",
    "csr.unicef_stat2_label": "Països africans, amb especial atenció a infants amb discapacitats",
    "csr.unicef_caption": "El CEO d'Artchitectours, el Sr. Jordi Puig, amb la Membre del Patronat del Comitè Espanyol d'UNICEF, la Sra. Anna Folch.",
    "csr.co2_p1": "El nostre compromís amb el medi ambient és una prioritat que guia totes les nostres accions. A través de la nostra col·laboració amb Sustainable Travel International (STI), entitat que connecta viatgers i empreses amb projectes verificats de compensació de carboni des de 2002, compensem el 100% de les emissions de CO₂ generades pels nostres viatges, invertint en projectes internacionals auditats que protegeixen ecosistemes vulnerables i impulsen les energies renovables.",
    "csr.table_trip": "Viatge",
    "csr.table_days": "Dies",
    "csr.table_offset": "Compensació CO₂",
    "csr.co2_projects_title": "Projectes als quals donem suport",

    // Homepage
    "home.hero_title": "Descobreix Ciutats\na Través de l'Arquitectura",
    "home.hero_subtitle": "Tours privats d'arquitectura, esdeveniments, xerrades i tallers dirigits per arquitectes locals.",
    "home.destinations_title": "Tours d'Arquitectura a les Ciutats més Avantguardistes del Món",
    "home.destinations_intro": "Cada itinerari es construeix al voltant dels edificis, no pas de llistes turístiques. Els nostres tours d'arquitectura estan guiats per arquitectes locals que coneixen la història del disseny de cada ciutat, els projectes actuals i els estudis que val la pena visitar: des dels habitatges modernistes de Copenhaguen fins a l'arquitectura residencial experimental de Tòquio.",
    "home.services_title": "Tours Guiats d'Arquitectura, Esdeveniments i Viatges Corporatius",
    "home.services_intro": "Tant si viatgeu sol, com si planifiqueu un viatge d'estudis per al vostre equip o organitzeu un congrés, dissenyem viatges centrats en l'arquitectura segons els interessos del vostre grup: tours públics, esdeveniments privats i viatges corporatius totalment gestionats.",
    "home.events_talks_title": "Esdeveniments d'Arquitectura i Xerrades Guiades",
    "home.study_trips_title": "Viatges d'Estudi Corporatius",
    "home.study_trips_desc": "Organitzeu el vostre viatge d'estudis per posar al dia el vostre equip o com a incentiu per als vostres clients o proveïdors. Adaptem els continguts segons els interessos de la vostra empresa o institució. Delegueu l'èxit dels vostres viatges als nostres professionals i obteniu el millor rendiment possible al vostre pressupost.",
    "home.congresses_title": "Congressos i Viatges en Grup",
    "home.congresses_desc": "Com a experts en arquitectura trobarem la millor ubicació per al vostre congrés, hotels amb interès en disseny i arquitectura, les activitats temàtiques més adequades per al vostre públic o grup, els millors ponents, rutes, guies-arquitectes, serveis i càtering.",
    "home.stories_title": "Opinions de Viatgers, Instagram i Històries d'Arquitectura",
    "home.stories_intro": "Descobriu què diuen els viatgers sobre recórrer ciutats amb arquitectes locals, seguiu-nos a Instagram i llegiu les nostres últimes històries sobre arquitectura i viatges arreu del món.",
    "home.faq_title": "Preguntes Freqüents",
    "home.instagram": "Instagram",
    "nav.trips": "Viatges",

    "faq.q1": "Què és un tour d'arquitectura?",
    "faq.a1": "Un tour d'arquitectura és una visita guiada centrada en els edificis, el disseny urbà i la història arquitectònica d'una ciutat, dirigida per un arquitecte local professional.",
    "faq.q2": "Qui dirigeix els tours d'Artchitectours?",
    "faq.a2": "Els nostres tours són dirigits per arquitectes locals, urbanistes, professors, dissenyadors i altres professionals de l'arquitectura que viuen i treballen a la ciutat que visiteu.",
    "faq.q3": "Qui pot unir-se a un tour d'arquitectura?",
    "faq.a3": "Els nostres tours d'arquitectura estan oberts a qualsevol persona amb interès per l'arquitectura, el disseny i l'urbanisme. No cal experiència professional prèvia.",
    "faq.q4": "A quines ciutats oferiu tours d'arquitectura?",
    "faq.a4": "Oferim tours d'arquitectura a ciutats d'arreu del món reconegudes pel seu disseny, afegint noves destinacions regularment.",
    "faq.q5": "Oferiu tours programats?",
    "faq.a5": "No. Tots els nostres tours són privats i personalitzats segons els interessos, l'horari i el nivell de coneixements de cada client.",
    "faq.q6": "Com puc reservar un tour d'arquitectura?",
    "faq.a6": "Exploreu la nostra pàgina de tours per veure els itineraris actuals o contacteu directament amb nosaltres per planificar un viatge a mida.",
    "faq.q7": "Per què triar un tour d'arquitectura?",
    "faq.a7": "Un tour d'arquitectura ofereix una manera diferent de descobrir i comprendre una ciutat a través dels seus edificis, espais i de la seva evolució urbana.",
    "faq.q8": "En quins idiomes estan disponibles els vostres tours?",
    "faq.a8": "Els idiomes disponibles depenen de la destinació i de la disponibilitat dels nostres guies locals.\n\nOferim tours en diferents idiomes segons la ciutat. Si teniu una petició específica, contacteu-nos.",
  },
};

const LanguageContext = createContext<LanguageContextProps | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("ENG");

  useEffect(() => {
    const saved = localStorage.getItem("app_lang") as Language;
    if (saved && ["ENG", "ESP", "FRA", "PORT", "CAT"].includes(saved)) {
      setLanguageState(saved);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("app_lang", lang);
  };

  const t = (key: string, defaultValue?: string): string => {
    return TRANSLATIONS[language]?.[key] ?? TRANSLATIONS["ENG"]?.[key] ?? defaultValue ?? key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
