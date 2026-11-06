/**
 * SEO-08: titles and meta descriptions per published locale.
 *
 * The page body already follows the URL's language (/es/…, or a language
 * domain), but every route's <title>/description was English-only, so a
 * Spanish URL advertised English metadata. `localizedSeo()` resolves the
 * request's locale (server: AsyncLocalStorage store; client: URL) and returns
 * the translated pair, falling back to English when a key or locale is missing.
 *
 * Translations are editorial drafts for review by the client/WEDOIT together
 * with the rest of the locale content (pending decision 2 in
 * audit/SEO-AUDIT-IMPLEMENTATION.md). Only claims present in the English copy
 * are used.
 */
import { getCurrentLocale, type Locale } from "./locale";

export interface SeoText {
  title: string;
  description: string;
}

type Translations = Partial<Record<Exclude<Locale, "en">, SeoText>>;

const BRAND = "Artchitectours";

const STATIC: Record<string, Translations> = {
  home: {
    es: {
      title: `${BRAND} — Tours de arquitectura privados con arquitectos locales`,
      description:
        "Tours de arquitectura privados, viajes de estudio, eventos y talleres en ciudades de diseño de todo el mundo, creados y guiados por arquitectos locales desde 2005.",
    },
    fr: {
      title: `${BRAND} — Visites d'architecture privées avec des architectes locaux`,
      description:
        "Visites d'architecture privées, voyages d'étude, événements et ateliers dans les grandes villes du design, conçus et guidés par des architectes locaux depuis 2005.",
    },
    pt: {
      title: `${BRAND} — Tours de arquitetura privados com arquitetos locais`,
      description:
        "Tours de arquitetura privados, viagens de estudo, eventos e workshops em cidades de design de todo o mundo, criados e guiados por arquitetos locais desde 2005.",
    },
    ca: {
      title: `${BRAND} — Tours d'arquitectura privats amb arquitectes locals`,
      description:
        "Tours d'arquitectura privats, viatges d'estudi, esdeveniments i tallers a ciutats de disseny de tot el món, creats i guiats per arquitectes locals des del 2005.",
    },
  },
  about: {
    es: {
      title: `Sobre ${BRAND} — Agencia de viajes de arquitectura desde 2005`,
      description:
        "Artchitectours empezó en 2005 con visitas guiadas de arquitectura en Barcelona y hoy es una red internacional de arquitectos guía en ciudades de todo el mundo.",
    },
    fr: {
      title: `À propos d'${BRAND} — Agence de voyages d'architecture depuis 2005`,
      description:
        "Artchitectours a commencé en 2005 par des visites guidées d'architecture à Barcelone et forme aujourd'hui un réseau international d'architectes-guides.",
    },
    pt: {
      title: `Sobre a ${BRAND} — Agência de viagens de arquitetura desde 2005`,
      description:
        "A Artchitectours começou em 2005 com visitas guiadas de arquitetura em Barcelona e é hoje uma rede internacional de arquitetos-guia em cidades de todo o mundo.",
    },
    ca: {
      title: `Sobre ${BRAND} — Agència de viatges d'arquitectura des del 2005`,
      description:
        "Artchitectours va començar el 2005 amb visites guiades d'arquitectura a Barcelona i avui és una xarxa internacional d'arquitectes guia a ciutats de tot el món.",
    },
  },
  "architecture-talks": {
    es: {
      title: `Charlas de arquitectura con profesionales locales · ${BRAND}`,
      description:
        "Añade a tu viaje o visita guiada una presentación o charla de un profesional local de la arquitectura o el diseño, con traducción simultánea disponible.",
    },
    fr: {
      title: `Conférences d'architecture par des professionnels locaux · ${BRAND}`,
      description:
        "Ajoutez à votre voyage ou visite guidée une présentation d'un professionnel local de l'architecture ou du design, avec traduction simultanée possible.",
    },
    pt: {
      title: `Palestras de arquitetura com profissionais locais · ${BRAND}`,
      description:
        "Acrescente à sua viagem ou visita guiada uma apresentação de um profissional local de arquitetura ou design, com tradução simultânea disponível.",
    },
    ca: {
      title: `Xerrades d'arquitectura amb professionals locals · ${BRAND}`,
      description:
        "Afegeix al teu viatge o visita guiada una presentació d'un professional local de l'arquitectura o el disseny, amb traducció simultània disponible.",
    },
  },
  "architecture-trips": {
    es: {
      title: `Viajes de estudio de arquitectura de varios días · ${BRAND}`,
      description:
        "Viajes de estudio de arquitectura de varios días, diseñados y guiados por arquitectos locales. Salidas programadas y expediciones a medida en todo el mundo.",
    },
    fr: {
      title: `Voyages d'étude d'architecture de plusieurs jours · ${BRAND}`,
      description:
        "Voyages d'étude d'architecture de plusieurs jours, conçus et guidés par des architectes locaux. Départs programmés et expéditions sur mesure dans le monde entier.",
    },
    pt: {
      title: `Viagens de estudo de arquitetura de vários dias · ${BRAND}`,
      description:
        "Viagens de estudo de arquitetura de vários dias, criadas e guiadas por arquitetos locais. Partidas programadas e expedições à medida em todo o mundo.",
    },
    ca: {
      title: `Viatges d'estudi d'arquitectura de diversos dies · ${BRAND}`,
      description:
        "Viatges d'estudi d'arquitectura de diversos dies, dissenyats i guiats per arquitectes locals. Sortides programades i expedicions a mida arreu del món.",
    },
  },
  "architecture-workshops": {
    es: {
      title: `Talleres de arquitectura — Cursos prácticos · ${BRAND}`,
      description:
        "Talleres educativos de arquitectura para estudiantes o público general, impartidos por arquitectos locales, desde sesiones de 4 horas hasta cursos de 2-3 días.",
    },
    fr: {
      title: `Ateliers d'architecture — Cours pratiques · ${BRAND}`,
      description:
        "Ateliers pédagogiques d'architecture pour étudiants ou grand public, animés par des architectes locaux, d'une séance de 4 heures à des cours de 2-3 jours.",
    },
    pt: {
      title: `Workshops de arquitetura — Cursos práticos · ${BRAND}`,
      description:
        "Workshops educativos de arquitetura para estudantes ou público em geral, conduzidos por arquitetos locais, de sessões de 4 horas a cursos de 2-3 dias.",
    },
    ca: {
      title: `Tallers d'arquitectura — Cursos pràctics · ${BRAND}`,
      description:
        "Tallers educatius d'arquitectura per a estudiants o públic general, impartits per arquitectes locals, des de sessions de 4 hores fins a cursos de 2-3 dies.",
    },
  },
  contact: {
    es: {
      title: `Contacto — Planifica tu tour de arquitectura · ${BRAND}`,
      description:
        "Contacta con Artchitectours para planificar tu tour de arquitectura por email, teléfono en varios países o Skype. Respondemos en un día laborable.",
    },
    fr: {
      title: `Contact — Préparez votre visite d'architecture · ${BRAND}`,
      description:
        "Contactez Artchitectours pour préparer votre visite d'architecture par e-mail, téléphone dans plusieurs pays ou Skype. Réponse sous un jour ouvré.",
    },
    pt: {
      title: `Contacto — Planeie o seu tour de arquitetura · ${BRAND}`,
      description:
        "Contacte a Artchitectours para planear o seu tour de arquitetura por email, telefone em vários países ou Skype. Respondemos num dia útil.",
    },
    ca: {
      title: `Contacte — Planifica el teu tour d'arquitectura · ${BRAND}`,
      description:
        "Contacta amb Artchitectours per planificar el teu tour d'arquitectura per correu, telèfon a diversos països o Skype. Responem en un dia laborable.",
    },
  },
  csr: {
    es: {
      title: `Responsabilidad social corporativa (RSC) · ${BRAND}`,
      description:
        "En Artchitectours somos conscientes del impacto del turismo en las comunidades y el medio ambiente. Conoce nuestra alianza UNICEF Pymes Amigas y la compensación de CO2.",
    },
    fr: {
      title: `Responsabilité sociale de l'entreprise (RSE) · ${BRAND}`,
      description:
        "Chez Artchitectours, nous mesurons l'impact du voyage sur les communautés et l'environnement. Découvrez notre partenariat UNICEF Pymes Amigas et la compensation CO2.",
    },
    pt: {
      title: `Responsabilidade social corporativa (RSC) · ${BRAND}`,
      description:
        "Na Artchitectours reconhecemos o impacto das viagens nas comunidades e no ambiente. Conheça a parceria UNICEF Pymes Amigas e o programa de compensação de CO2.",
    },
    ca: {
      title: `Responsabilitat social corporativa (RSC) · ${BRAND}`,
      description:
        "A Artchitectours som conscients de l'impacte dels viatges en les comunitats i el medi ambient. Coneix l'aliança UNICEF Pymes Amigas i la compensació de CO2.",
    },
  },
  destinations: {
    es: {
      title: `Destinos — Tours de arquitectura en ciudades · ${BRAND}`,
      description:
        "Descubre destinos de arquitectura en Europa, Asia, América y otras regiones. Visitas guiadas por arquitectos locales en las principales ciudades del diseño.",
    },
    fr: {
      title: `Destinations — Visites d'architecture en ville · ${BRAND}`,
      description:
        "Découvrez des destinations d'architecture en Europe, en Asie, aux Amériques et ailleurs. Visites guidées par des architectes locaux dans les grandes villes du design.",
    },
    pt: {
      title: `Destinos — Tours de arquitetura em cidades · ${BRAND}`,
      description:
        "Descubra destinos de arquitetura na Europa, Ásia, Américas e outras regiões. Visitas guiadas por arquitetos locais nas principais cidades do design.",
    },
    ca: {
      title: `Destinacions — Tours d'arquitectura a ciutats · ${BRAND}`,
      description:
        "Descobreix destinacions d'arquitectura a Europa, Àsia, Amèrica i altres regions. Visites guiades per arquitectes locals a les principals ciutats del disseny.",
    },
  },
  events: {
    es: {
      title: `Eventos de arquitectura y apoyo a congresos · ${BRAND}`,
      description:
        "Organiza un evento profesional de arquitectura con Artchitectours: apoyo a congresos, ponentes expertos, rutas temáticas, arquitectos guía, catering y logística.",
    },
    fr: {
      title: `Événements d'architecture et appui aux congrès · ${BRAND}`,
      description:
        "Organisez un événement professionnel d'architecture avec Artchitectours : congrès, intervenants experts, parcours thématiques, architectes-guides, traiteur et logistique.",
    },
    pt: {
      title: `Eventos de arquitetura e apoio a congressos · ${BRAND}`,
      description:
        "Organize um evento profissional de arquitetura com a Artchitectours: apoio a congressos, oradores especializados, rotas temáticas, arquitetos-guia, catering e logística.",
    },
    ca: {
      title: `Esdeveniments d'arquitectura i suport a congressos · ${BRAND}`,
      description:
        "Organitza un esdeveniment professional d'arquitectura amb Artchitectours: suport a congressos, ponents experts, rutes temàtiques, arquitectes guia, càtering i logística.",
    },
  },
  "legal-note": {
    es: {
      title: `Aviso legal — ${BRAND}`,
      description:
        "Aviso legal, condiciones de uso, propiedad intelectual e información sobre protección de datos y privacidad de Artchitectours.",
    },
    fr: {
      title: `Mentions légales — ${BRAND}`,
      description:
        "Mentions légales, conditions d'utilisation, propriété intellectuelle et informations sur la protection des données d'Artchitectours.",
    },
    pt: {
      title: `Aviso legal — ${BRAND}`,
      description:
        "Aviso legal, condições de utilização, propriedade intelectual e informação sobre proteção de dados e privacidade da Artchitectours.",
    },
    ca: {
      title: `Avís legal — ${BRAND}`,
      description:
        "Avís legal, condicions d'ús, propietat intel·lectual i informació sobre protecció de dades i privacitat d'Artchitectours.",
    },
  },
  newsletter: {
    es: {
      title: `Suscríbete a nuestra newsletter · ${BRAND}`,
      description:
        "Suscríbete a la newsletter de Artchitectours para recibir noticias de arquitectura, próximos tours guiados, novedades de viaje y descuentos exclusivos por email.",
    },
    fr: {
      title: `Abonnez-vous à notre newsletter · ${BRAND}`,
      description:
        "Abonnez-vous à la newsletter d'Artchitectours pour recevoir l'actualité de l'architecture, les prochaines visites guidées, nos nouveautés et des réductions exclusives.",
    },
    pt: {
      title: `Subscreva a nossa newsletter · ${BRAND}`,
      description:
        "Subscreva a newsletter da Artchitectours para receber notícias de arquitetura, próximos tours guiados, novidades de viagem e descontos exclusivos por email.",
    },
    ca: {
      title: `Subscriu-te al nostre butlletí · ${BRAND}`,
      description:
        "Subscriu-te al butlletí d'Artchitectours per rebre notícies d'arquitectura, propers tours guiats, novetats de viatge i descomptes exclusius per correu.",
    },
  },
  reviews: {
    es: {
      title: `Opiniones — Lo que dicen nuestros viajeros — ${BRAND}`,
      description:
        "Opiniones de arquitectos, diseñadores y viajeros que han participado en nuestros tours de arquitectura guiados en todo el mundo.",
    },
    fr: {
      title: `Avis — Ce que disent nos voyageurs — ${BRAND}`,
      description:
        "Avis d'architectes, de designers et de voyageurs ayant participé à nos visites d'architecture guidées dans le monde entier.",
    },
    pt: {
      title: `Opiniões — O que dizem os nossos viajantes — ${BRAND}`,
      description:
        "Opiniões de arquitetos, designers e viajantes que participaram nos nossos tours de arquitetura guiados em todo o mundo.",
    },
    ca: {
      title: `Opinions — El que diuen els nostres viatgers — ${BRAND}`,
      description:
        "Opinions d'arquitectes, dissenyadors i viatgers que han participat en els nostres tours d'arquitectura guiats arreu del món.",
    },
  },
  "tailor-made-tours": {
    es: {
      title: `Tours de arquitectura a medida en todo el mundo · ${BRAND}`,
      description:
        "Visitas guiadas de arquitectura y diseño a medida, adaptadas a los intereses, fechas y ciudad de tu grupo y planificadas con arquitectos locales.",
    },
    fr: {
      title: `Visites d'architecture sur mesure dans le monde · ${BRAND}`,
      description:
        "Visites guidées d'architecture et de design sur mesure, adaptées aux intérêts, aux dates et à la ville de votre groupe, préparées avec des architectes locaux.",
    },
    pt: {
      title: `Tours de arquitetura à medida em todo o mundo · ${BRAND}`,
      description:
        "Visitas guiadas de arquitetura e design à medida, adaptadas aos interesses, datas e cidade do seu grupo e planeadas com arquitetos locais.",
    },
    ca: {
      title: `Tours d'arquitectura a mida arreu del món · ${BRAND}`,
      description:
        "Visites guiades d'arquitectura i disseny a mida, adaptades als interessos, dates i ciutat del teu grup i planificades amb arquitectes locals.",
    },
  },
  "tour-packages": {
    es: {
      title: `Catálogo de tours de arquitectura: de 4 h a 3 días · ${BRAND}`,
      description:
        "Elige un tour guiado de arquitectura de 4 horas, 8 horas, 2 o 3 días en nuestro catálogo, con arquitectos locales y adaptado a tus intereses y horarios.",
    },
    fr: {
      title: `Catalogue de visites d'architecture : de 4 h à 3 jours · ${BRAND}`,
      description:
        "Choisissez une visite guidée d'architecture de 4 heures, 8 heures, 2 ou 3 jours dans notre catalogue, avec des architectes locaux et selon vos intérêts.",
    },
    pt: {
      title: `Catálogo de tours de arquitetura: de 4 h a 3 dias · ${BRAND}`,
      description:
        "Escolha um tour guiado de arquitetura de 4 horas, 8 horas, 2 ou 3 dias no nosso catálogo, com arquitetos locais e adaptado aos seus interesses e horários.",
    },
    ca: {
      title: `Catàleg de tours d'arquitectura: de 4 h a 3 dies · ${BRAND}`,
      description:
        "Tria un tour guiat d'arquitectura de 4 hores, 8 hores, 2 o 3 dies del nostre catàleg, amb arquitectes locals i adaptat als teus interessos i horaris.",
    },
  },
  tours: {
    es: {
      title: `Tours de arquitectura — Guiados por arquitectos · ${BRAND}`,
      description:
        "Tours de arquitectura guiados por arquitectos locales en todo el mundo: catálogo de tours, tours a medida, talleres y charlas de arquitectura.",
    },
    fr: {
      title: `Visites d'architecture — Guidées par des architectes · ${BRAND}`,
      description:
        "Visites d'architecture guidées par des architectes locaux dans le monde entier : catalogue, visites sur mesure, ateliers et conférences d'architecture.",
    },
    pt: {
      title: `Tours de arquitetura — Guiados por arquitetos · ${BRAND}`,
      description:
        "Tours de arquitetura guiados por arquitetos locais em todo o mundo: catálogo de tours, tours à medida, workshops e palestras de arquitetura.",
    },
    ca: {
      title: `Tours d'arquitectura — Guiats per arquitectes · ${BRAND}`,
      description:
        "Tours d'arquitectura guiats per arquitectes locals arreu del món: catàleg de tours, tours a mida, tallers i xerrades d'arquitectura.",
    },
  },
};

/** City template (destination pages); `{city}` / `{country}` are replaced. */
const DESTINATION: Translations & { en: SeoText } = {
  en: {
    title: "{city} Architecture Tours with Local Architects",
    description:
      "Private architecture tours in {city}, {country}, designed and guided by local architects.",
  },
  es: {
    title: "Tours de arquitectura en {city} con arquitectos locales",
    description:
      "Tours de arquitectura privados en {city}, {country}, diseñados y guiados por arquitectos locales.",
  },
  fr: {
    title: "Visites d'architecture à {city} avec des architectes locaux",
    description:
      "Visites d'architecture privées à {city}, {country}, conçues et guidées par des architectes locaux.",
  },
  pt: {
    title: "Tours de arquitetura em {city} com arquitetos locais",
    description:
      "Tours de arquitetura privados em {city}, {country}, criados e guiados por arquitetos locais.",
  },
  ca: {
    title: "Tours d'arquitectura a {city} amb arquitectes locals",
    description:
      "Tours d'arquitectura privats a {city}, {country}, dissenyats i guiats per arquitectes locals.",
  },
};

function currentLocale(): Locale {
  try {
    return getCurrentLocale().locale;
  } catch {
    return "en";
  }
}

/** Translated title/description for a static route, English otherwise. */
export function localizedSeo(key: string, english: SeoText): SeoText {
  const locale = currentLocale();
  if (locale === "en") return english;
  return STATIC[key]?.[locale] ?? english;
}

/** Destination (city) page title/description in the request's locale. */
export function destinationSeo(city: string, country: string): SeoText {
  const locale = currentLocale();
  const text = (locale !== "en" && DESTINATION[locale]) || DESTINATION.en;
  const fill = (s: string) => s.replace(/\{city\}/g, city).replace(/\{country\}/g, country);
  return { title: fill(text.title), description: fill(text.description) };
}

/** True when the request is served in a non-default locale. */
export function isNonDefaultLocale(): boolean {
  return currentLocale() !== "en";
}
