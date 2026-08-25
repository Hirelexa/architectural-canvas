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
    "tours.tailor_made_badge": "TAILOR MADE TOURS",
    "tours.tailor_made_desc":
      "Every project, group, and journey is unique. Share your interests, objectives, or the purpose of your visit, and we'll create a bespoke architecture or design tour with one of our expert local architects. Each itinerary is tailored to your goals, helping you make the most of your time.",
    "tours.packages_badge": "TOUR PACKAGES",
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
    "form.label.city": "City / destination",
    "form.label.group": "Group size",
    "form.label.date": "Date",
    "form.label.message": "Your architectural tour idea",
    "form.label.language": "Preferred Language",
    "form.placeholder.language": "Choose language",
    "form.label.phone": "Phone",
    "form.label.destination": "Destination",
    "form.label.groupSize": "Group size",
    "form.label.inquiryType": "Inquiry type",
    "form.label.newsletter": "Newsletter",
    "form.label.duration": "Duration (hours / days)",
    "form.label.interests": "Interests (contemporary, modernism, urbanism, landscape, interiors…)",
    "form.label.package": "Package (4h / 8h / 2d / 3d)",
    "form.label.preferred_date": "Preferred date",
    "form.label.anything_else": "Anything else?",
    "form.status.success": "Message received. We will reply within 48h.",
    "form.status.submitting": "Sending your message...",
    "form.status.reply_time": "We reply within 48 hours.",
    "form.status.news_success": "Thank you for subscribing!",
    "form.status.news_success_details":
      "We have received your subscription request. You are now signed up to receive our newsletter and updates.",
    "form.label.subscribe_newsletter": "Yes, I want to subscribe",
    "form.label.no": "No",
    "form.placeholder.destination_eg": "e.g. Barcelona, Copenhagen, Tokyo",
    "form.placeholder.inquiry_choose": "Choose one option",
    "form.label.inquiry_news": "Newsletter Subscription",
    "form.label.inquiry_package": "Tour Package",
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
    "packages.eyebrow": "· Tour Packages",
    "packages.title": "4-hour, 8-hour, 2-day and 3-day architecture tours",
    "packages.intro":
      "Our standard architecture tour packages have a fixed duration and route — usually 4 or 8 hours, but by connecting different tours they can extend to two or three days. Let our architects advise you on how to take the most advantage of your guided visit in every city.",
    "packages.example_tour": "Example tour: view a full itinerary",
    "packages.form_title": "Book a tour package",
    "packages.submit": "Request package",

    // Reviews Page
    "reviews.eyebrow": "· Reviews",
    "reviews.title": "What our travellers say",
    "reviews.intro": "A selection of recent reviews from our architecture tours around the world.",

    // Newsletter Page
    "newsletter.eyebrow": "· Newsletter",
    "newsletter.title": "Subscribe to our Newsletter",
    "newsletter.intro": "Subscribe to our Newsletter to receive our last news and updates",
  },
  ESP: {
    // Navigation
    "nav.contact": "CONTACTO",
    "nav.about": "SOBRE NOSOTROS",
    "nav.events": "EVENTOS",
    "nav.tours": "TOURS",
    "nav.destinations": "DESTINOS",
    "tours.tailor_made_badge": "TOURS A MEDIDA",
    "tours.tailor_made_desc":
      "Cada proyecto, grupo y viaje es único. Cuéntanos tus intereses, objetivos o el propósito de tu visita y crearemos un tour de arquitectura o diseño a medida con uno de nuestros arquitectos locales expertos. Cada itinerario se adapta a tus metas para ayudarte a aprovechar al máximo tu tiempo.",
    "tours.packages_badge": "PAQUETES DE TOURS",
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
    "about.newsletter_title": "· Suscripción al Boletín",
    "about.newsletter_desc":
      "Suscríbase a nuestro boletín para recibir nuestras últimas noticias y actualizaciones",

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
    "form.label.city": "Ciudad / destino",
    "form.label.group": "Tamaño del grupo",
    "form.label.date": "Fecha",
    "form.label.message": "Tu idea de tour de arquitectura",
    "form.label.language": "Idioma preferido",
    "form.placeholder.language": "Elige idioma",
    "form.label.phone": "Teléfono",
    "form.label.destination": "Destino",
    "form.label.groupSize": "Tamaño del grupo",
    "form.label.inquiryType": "Tipo de consulta",
    "form.label.newsletter": "Boletín informativo",
    "form.label.duration": "Duración (horas / días)",
    "form.label.interests":
      "Intereses (contemporáneo, modernismo, urbanismo, paisajismo, interiores…)",
    "form.label.package": "Paquete (4h / 8h / 2d / 3d)",
    "form.label.preferred_date": "Fecha preferida",
    "form.label.anything_else": "¿Algo más?",
    "form.status.success": "Mensaje recibido. Responderemos en h.",
    "form.status.submitting": "Enviando tu mensaje...",
    "form.status.reply_time": "Respondemos en un plazo de 48 horas.",
    "form.status.news_success": "¡Gracias por suscribirse!",
    "form.status.news_success_details":
      "Hemos recibido su solicitud de suscripción. Ya está registrado para recibir nuestro boletín y novedades.",
    "form.label.subscribe_newsletter": "Sí, quiero suscribirme",
    "form.label.no": "No",
    "form.placeholder.destination_eg": "ej. Barcelona, Copenhague, Tokio",
    "form.placeholder.inquiry_choose": "Selecciona una opción",
    "form.label.inquiry_news": "Suscripción al Boletín",
    "form.label.inquiry_package": "Paquete de viaje",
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
    "tours.popular": "Tours Populares",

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
    "packages.eyebrow": "· Paquetes de Viaje",
    "packages.title": "Tours de arquitectura de 4 horas, 8 horas, 2 días y 3 días",
    "packages.intro":
      "Nuestros paquetes estándar de visitas de arquitectura tienen una duración y ruta fijas, normalmente de 4 u 8 horas, pero conectando diferentes visitas pueden ampliarse a dos o tres días. Deje que nuestros arquitectos le asesoren sobre cómo aprovechar al máximo su visita guiada en cada ciudad.",
    "packages.example_tour": "Tour de ejemplo: ver un itinerario completo",
    "packages.form_title": "Reservar un paquete de viaje",
    "packages.submit": "Solicitar paquete",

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
  },
  FRA: {
    // Navigation
    "nav.contact": "CONTACT",
    "nav.about": "À PROPOS DE NOUS",
    "nav.events": "ÉVÉNEMENTS",
    "nav.tours": "VISITES",
    "nav.destinations": "DESTINATIONS",
    "tours.tailor_made_badge": "TOURS SUR MESURE",
    "tours.tailor_made_desc":
      "Chaque projet, groupe et voyage est unique. Partagez vos intérêts, vos objectifs ou le but de votre visite, et nous créerons une visite d'architecture ou de design sur mesure avec l'un de nos architectes locaux experts. Chaque itinéraire est adapté à vos objectifs, vous aidant à tirer le meilleur parti de votre temps.",
    "tours.packages_badge": "OFFRES DE TOURS",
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
    "form.label.lastName": "Nom de famille",
    "form.label.email": "E-mail",
    "form.label.city": "Ville / destination",
    "form.label.group": "Taille du groupe",
    "form.label.date": "Date",
    "form.label.message": "Votre idée de visite d'architecture",
    "form.label.language": "Langue préférée",
    "form.placeholder.language": "Choisissez la langue",
    "form.label.phone": "Téléphone",
    "form.label.destination": "Destination",
    "form.label.groupSize": "Taille du groupe",
    "form.label.inquiryType": "Type de demande",
    "form.label.newsletter": "Lettre d'information",
    "form.label.duration": "Durée (heures / jours)",
    "form.label.interests": "Intérêts (contemporain, modernisme, urbanisme, paysage, intérieurs…)",
    "form.label.package": "Forfait (4h / 8h / 2j / 3j)",
    "form.label.preferred_date": "Date préférée",
    "form.label.anything_else": "Autre chose ?",
    "form.status.success": "Message reçu. Nous répondrons dans les 48h.",
    "form.status.submitting": "Envoi de votre message...",
    "form.status.reply_time": "Nous répondons sous 48 heures.",
    "form.status.news_success": "Merci pour votre abonnement !",
    "form.status.news_success_details":
      "Nous avons bien reçu votre demande d'abonnement. Vous êtes désormais inscrit pour recevoir notre newsletter et nos actualités.",
    "form.label.subscribe_newsletter": "Oui, je souhaite m'abonner",
    "form.label.no": "Non",
    "form.placeholder.destination_eg": "ex. Barcelone, Copenhague, Physique, Tokyo",
    "form.placeholder.inquiry_choose": "Choisissez une option",
    "form.label.inquiry_news": "Abonnement à la Newsletter",
    "form.label.inquiry_package": "Forfait voyage",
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
    "tours.popular": "Visites Populaires",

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
    "packages.eyebrow": "· Forfaits Voyage",
    "packages.title": "Visites d'architecture de 4h, 8h, 2 jours et 3 jours",
    "packages.intro":
      "Nos forfaits de visites d'architecture standard ont une durée et un itinéraire fixes — généralement 4 ou 8 heures, mais ils peuvent s'étendre sur deux ou trois jours en combinant différentes visites. Laissez nos architectes vous conseiller pour optimiser votre visite guidée dans chaque ville.",
    "packages.example_tour": "Exemple de visite : voir un itinéraire complet",
    "packages.form_title": "Réserver un forfait de visite",
    "packages.submit": "Demander le forfait",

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
  },
  PORT: {
    // Navigation
    "nav.contact": "CONTATO",
    "nav.about": "SOBRE NÓS",
    "nav.events": "EVENTOS",
    "nav.tours": "TOURS",
    "nav.destinations": "DESTINOS",
    "tours.tailor_made_badge": "TOURS SOB MEDIDA",
    "tours.tailor_made_desc":
      "Cada projeto, grupo e viagem é único. Compartilhe seus interesses, objetivos ou a finalidade da sua visita e criaremos um tour de arquitetura ou design sob medida com um de nossos arquitetos locais especialistas. Cada itinerário é adaptado aos seus objetivos, ajudando você a aproveitar ao máximo seu tempo.",
    "tours.packages_badge": "PACOTES DE TOURS",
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
    "form.label.city": "Cidade / destino",
    "form.label.group": "Tamanho do grupo",
    "form.label.date": "Data",
    "form.label.message": "Sua ideia de tour de arquitetura",
    "form.label.language": "Idioma preferido",
    "form.placeholder.language": "Escolha o idioma",
    "form.label.phone": "Telefone",
    "form.label.destination": "Destino",
    "form.label.groupSize": "Tamanho do grupo",
    "form.label.inquiryType": "Tipo de consulta",
    "form.label.newsletter": "Boletim informativo",
    "form.label.duration": "Duração (horas / dias)",
    "form.label.interests":
      "Interesses (contemporâneo, modernismo, urbanismo, paisagismo, interiores…)",
    "form.label.package": "Pacote (4h / 8h / 2d / 3d)",
    "form.label.preferred_date": "Data preferida",
    "form.label.anything_else": "Mais alguma coisa?",
    "form.status.success": "Mensagem recebida. Responderemos em 48h.",
    "form.status.submitting": "Enviando sua mensagem...",
    "form.status.reply_time": "Respondemos em até 48 horas.",
    "form.status.news_success": "Obrigado por se inscrever!",
    "form.status.news_success_details":
      "Recebemos sua solicitação de inscrição. Agora você está cadastrado para receber nosso boletim informativo e atualizações.",
    "form.label.subscribe_newsletter": "Sim, eu quero me inscrever",
    "form.label.no": "Não",
    "form.placeholder.destination_eg": "ex. Barcelona, Copenhague, Tóquio",
    "form.placeholder.inquiry_choose": "Escolha uma opção",
    "form.label.inquiry_news": "Inscrição no Boletim Informativo",
    "form.label.inquiry_package": "Pacote de viagem",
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
    "tours.popular": "Tours Populares",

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
    "packages.eyebrow": "· Pacotes de Viagem",
    "packages.title": "Tours de arquitetura de 4 horas, 8 horas, 2 dias e 3 dias",
    "packages.intro":
      "Nossos pacotes padrão de visitas de arquitetura têm duração e rota fixas — geralmente 4 ou 8 horas, mas ao conectar diferentes visitas podem se estender por dois ou três dias. Deixe que nossos arquitetos o aconselhem sobre como aproveitar ao máximo sua visita guiada em cada cidade.",
    "packages.example_tour": "Tour de exemplo: ver um itinerário completo",
    "packages.form_title": "Reservar um pacote de viagem",
    "packages.submit": "Solicitar pacote",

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
  },
  CAT: {
    // Navigation
    "nav.contact": "CONTACTE",
    "nav.about": "QUI SOM",
    "nav.events": "ESDEVENIMENTS",
    "nav.tours": "TOURS",
    "nav.destinations": "DESTINACIONS",
    "tours.tailor_made_badge": "TOURS A MIDA",
    "tours.tailor_made_desc":
      "Cada projecte, grup i viatge és únic. Comparteix els teus interessos, objectius o el propòsit de la teva visita i crearem un tour d'arquitectura o disseny a mida amb un dels nostres arquitectes locals experts. Cada itinerari s'adapta als teus objectius, ajudant-te a aprofitar al màxim el teu temps.",
    "tours.packages_badge": "PAQUETS DE TOURS",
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
    "form.label.city": "Ciutat / destinació",
    "form.label.group": "Mida del grup",
    "form.label.date": "Data",
    "form.label.message": "La teva idea de tour d'arquitectura",
    "form.label.language": "Idioma preferit",
    "form.placeholder.language": "Tria idioma",
    "form.label.phone": "Telèfon",
    "form.label.destination": "Destinació",
    "form.label.groupSize": "Mida del grup",
    "form.label.inquiryType": "Tipus de consulta",
    "form.label.newsletter": "Butlletí informatiu",
    "form.label.duration": "Durada (hores / dies)",
    "form.label.interests":
      "Interessos (contemporani, modernisme, urbanisme, paisagisme, interiors…)",
    "form.label.package": "Paquet (4h / 8h / 2d / 3d)",
    "form.label.preferred_date": "Data preferida",
    "form.label.anything_else": "Alguna cosa més?",
    "form.status.success": "Missatge rebut. Respondrem en 48h.",
    "form.status.submitting": "Enviant el teu missatge...",
    "form.status.reply_time": "Respondrem en un termini de 48 hores.",
    "form.status.news_success": "Gràcies per subscriure't!",
    "form.status.news_success_details":
      "Hem rebut la teva sol·licitud de subscripció. Ja estàs registrat per rebre el nostre butlletí i novetats.",
    "form.label.subscribe_newsletter": "Sí, em vull subscriure",
    "form.label.no": "No",
    "form.placeholder.destination_eg": "ex. Barcelona, Copenhaguen, Tòquio",
    "form.placeholder.inquiry_choose": "Tria una opció",
    "form.label.inquiry_news": "Subscripció al Butlletí",
    "form.label.inquiry_package": "Paquet de viatge",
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
    "tours.popular": "Tours Populars",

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
    "packages.eyebrow": "· Paquets de Viatge",
    "packages.title": "Tours d'arquitectura de 4 hores, 8 hores, 2 dies i 3 dies",
    "packages.intro":
      "Els nostres paquets estàndard de visites d'arquitectura tenen una durada i ruta fixes — normalment de 4 o 8 hores, de manera que connectant diferents visites es poden ampliar a dos o tres dies. Deixeu que els nostres arquitectes us assessorin sobre com aprofitar al màxim la vostra visita guiada a cada ciutat.",
    "packages.example_tour": "Tour d'exemple: veure un itinerari complet",
    "packages.form_title": "Reservar un paquet de viatge",
    "packages.submit": "Sol·licitar paquet",

    // Reviews Page
    "reviews.eyebrow": "· Opinions",
    "reviews.title": "El que diuen els nostres viatgers",
    "reviews.intro": "Una selecció d'opinions recents dels nostres viatges d'arquitectura pel món.",

    // Newsletter Page
    "newsletter.eyebrow": "· Butlletí",
    "newsletter.title": "Subscriu-te al nostre butlletí",
    "newsletter.intro":
      "Subscriu-te al nostre butlletí per rebre les nostres últimes notícies i actualitzacions",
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
