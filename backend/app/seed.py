"""Idempotent sample-data seed script. Run with: python -m app.seed"""

import datetime

from app import models
from app.db_config import Base, SessionLocal, engine


def _img(seed: str) -> str:
    return f"https://picsum.photos/seed/{seed}/1200/800"


def clear_all(db):
    for model in [
        models.Inquiry,
        models.CompanyStat,
        models.EventProcessStep,
        models.EventOffer,
        models.EventCategory,
        models.NewsArticle,
        models.BlogPost,
        models.Testimonial,
        models.Review,
        models.TourPackage,
        models.TourRelation,
        models.TourMeta,
        models.TourImage,
        models.TourDescriptionParagraph,
        models.Tour,
        models.Destination,
        models.Country,
        models.Continent,
    ]:
        db.query(model).delete()
    db.commit()


def seed_geography(db) -> dict[str, models.Country]:
    continents = {name: models.Continent(name=name) for name in ["Europe", "Asia", "Americas"]}
    db.add_all(continents.values())
    db.flush()

    country_defs = {
        "Denmark": "Europe",
        "Spain": "Europe",
        "Germany": "Europe",
        "Austria": "Europe",
        "Italy": "Europe",
        "Japan": "Asia",
        "United Arab Emirates": "Asia",
        "United States": "Americas",
        "Brazil": "Americas",
    }
    countries = {
        name: models.Country(name=name, continent=continents[continent_name])
        for name, continent_name in country_defs.items()
    }
    db.add_all(countries.values())
    db.flush()
    return countries


def seed_destinations(db, countries: dict[str, models.Country]) -> dict[str, models.Destination]:
    destination_defs = [
        ("copenhagen", "Copenhagen", "Denmark", "Danish Modernism shaped a city of quiet, human-scaled design."),
        ("barcelona", "Barcelona", "Spain", "Gaudi's Barcelona blends Catalan Modernisme with Mediterranean light."),
        ("berlin", "Berlin", "Germany", "Bauhaus roots and post-war reconstruction define Berlin's skyline."),
        ("vienna", "Vienna", "Austria", "Secessionist facades and imperial grandeur meet in Vienna."),
        ("rome", "Rome", "Italy", "Two millennia of architecture layered across the eternal city."),
        ("tokyo", "Tokyo", "Japan", "Metabolism and contemporary minimalism define Tokyo's built form."),
        ("dubai", "Dubai", "United Arab Emirates", "A skyline of engineering ambition rising from the desert."),
        ("new-york", "New York", "United States", "The birthplace of the skyscraper and Art Deco icons."),
        ("rio-de-janeiro", "Rio de Janeiro", "Brazil", "Oscar Niemeyer's modernist curves against Atlantic coastline."),
        ("chicago", "Chicago", "United States", "The Chicago School gave the world its first steel-frame towers."),
    ]
    destinations = {}
    for slug, name, country_name, description in destination_defs:
        destinations[slug] = models.Destination(
            slug=slug,
            name=name,
            country=countries[country_name],
            image_url=_img(slug),
            description=description,
            source_url=f"https://en.wikipedia.org/wiki/{name.replace(' ', '_')}",
        )
    db.add_all(destinations.values())
    db.flush()
    return destinations


def seed_tours(db) -> dict[str, models.Tour]:
    tour_defs = [
        (
            "barcelona-modernism",
            "Barcelona Modernism",
            "Barcelona",
            [
                "Barcelona's Modernisme movement transformed the city at the turn of the 20th century, "
                "led by Antoni Gaudi and his contemporaries.",
                "This tour traces the Eixample district's ornate facades, from Casa Batllo to the "
                "unfinished Sagrada Familia, with commentary from a licensed architect guide.",
            ],
            [("Duration", "4 hours"), ("Languages available", "EN · ES · FR · PT"),
             ("Minimum group size", "2"), ("Maximum group size", "15"), ("Customizable tour", "Yes")],
        ),
        (
            "tokyo-contemporary",
            "Tokyo Contemporary Architecture",
            "Tokyo",
            [
                "From Kenzo Tange's Metabolist landmarks to the latest work by SANAA and Sou Fujimoto, "
                "Tokyo's contemporary architecture rewards close attention.",
                "The tour moves through Omotesando, Shibuya, and Roppongi, pausing at galleries, "
                "flagship stores, and public buildings that define the city's design language.",
            ],
            [("Duration", "8 hours"), ("Languages available", "EN · JA"),
             ("Minimum group size", "2"), ("Maximum group size", "12"), ("Customizable tour", "Yes")],
        ),
        (
            "vienna-jugendstil",
            "Vienna Jugendstil Walk",
            "Vienna",
            [
                "Vienna's Secession movement broke from academic tradition at the end of the 19th century.",
                "This walk covers the Secession Building, Otto Wagner's Postal Savings Bank, and "
                "the ornamented apartment blocks of the Ringstrasse.",
            ],
            [("Duration", "4 hours"), ("Languages available", "EN · DE"),
             ("Minimum group size", "2"), ("Maximum group size", "15"), ("Customizable tour", "No")],
        ),
        (
            "copenhagen-danish-modern",
            "Copenhagen Danish Modern",
            "Copenhagen",
            [
                "Danish Modernism prized craftsmanship, natural materials, and restraint.",
                "The tour visits Arne Jacobsen's SAS Royal Hotel, the Royal Danish Playhouse, "
                "and the harbourside developments reshaping the city today.",
            ],
            [("Duration", "2 days"), ("Languages available", "EN · DA"),
             ("Minimum group size", "2"), ("Maximum group size", "10"), ("Customizable tour", "Yes")],
        ),
    ]

    tours = {}
    for slug, title, city, paragraphs, meta in tour_defs:
        tour = models.Tour(
            slug=slug,
            title=title,
            city=city,
            hero_image_url=_img(f"{slug}-hero"),
            source_url=f"https://example.com/tours/{slug}",
        )
        tour.description_paragraphs = [
            models.TourDescriptionParagraph(body=body, sort_order=i) for i, body in enumerate(paragraphs)
        ]
        tour.gallery = [
            models.TourImage(image_url=tour.hero_image_url, sort_order=0),
            models.TourImage(image_url=_img(f"{slug}-2"), sort_order=1),
            models.TourImage(image_url=_img(f"{slug}-3"), sort_order=2),
        ]
        tour.meta = [
            models.TourMeta(label=label, value=value, sort_order=i) for i, (label, value) in enumerate(meta)
        ]
        tours[slug] = tour

    db.add_all(tours.values())
    db.flush()

    slugs = list(tours.keys())
    for slug in slugs:
        related_slugs = [s for s in slugs if s != slug]
        for i, related_slug in enumerate(related_slugs):
            db.add(models.TourRelation(tour_id=tours[slug].id, related_tour_id=tours[related_slug].id, sort_order=i))
    db.flush()
    return tours


def seed_tour_packages(db):
    packages = [
        ("4H", "Half-day essentials", "A focused 4-hour walk through a single district's defining buildings."),
        ("8H", "Full-day deep dive", "A full day covering multiple neighborhoods with a lunch break included."),
        ("2D", "Weekend immersion", "Two days combining guided walks with a studio or gallery visit."),
        ("3D", "Long-weekend program", "Three days across the city, including day trips to nearby sites."),
    ]
    db.add_all(
        models.TourPackage(duration_code=code, title=title, body=body, sort_order=i)
        for i, (code, title, body) in enumerate(packages)
    )


def seed_reviews(db):
    reviews = [
        ("Congress", "Barcelona", "Senior Director, AIA Meetings",
         "The logistics were flawless and the architectural walk was the highlight of our congress."),
        ("Study trip", "Rotterdam", "Programme Lead, TU Delft",
         "Our students still talk about the Rotterdam study trip a year later."),
        ("Study trip", "Vienna", "Faculty Coordinator, ETH Zurich",
         "Well-paced, well-researched, and adapted to our syllabus without any friction."),
        ("Workshop", "Milan", "Ms Nadine Smeyers — Transportation Research Institute (IMOB), Hasselt University",
         "The workshop facilitators struck the right balance between lecture and site visit."),
        ("Seminar", "Copenhagen", "Head of Events, Danish Architecture Center",
         "A seminar partner who understands both the content and the room."),
        ("Congress", "Vienna", "Meetings Manager, European Urbanism Council",
         "Every detail, from venue scouting to speaker logistics, was handled with care."),
    ]
    db.add_all(
        models.Review(context_type=ctx, context_location=loc, author_name=author, body=body)
        for ctx, loc, author, body in reviews
    )


def seed_testimonials(db):
    testimonials = [
        ("talks", "The talk gave our members a genuinely fresh perspective on adaptive reuse.",
         "Ms Nadine Smeyers — Transportation Research Institute (IMOB), Hasselt University"),
        ("talks", "Engaging, well-researched, and perfectly timed for our audience.",
         "Programme Chair, Nordic Architecture Forum"),
        ("workshops", "Hands-on, well-structured, and immediately applicable to our studio work.",
         "Studio Director, Politecnico di Milano"),
        ("workshops", "Our team left with tools they still use months later.",
         "Head of Design, Urban Practice Studio"),
        ("events", "They understood our brief immediately and delivered beyond it.",
         "Events Lead, International Congress of Architects"),
        ("events", "A dependable partner for high-stakes, multi-day programs.",
         "Director of Operations, Global Design Summit"),
    ]
    db.add_all(
        models.Testimonial(tag=tag, quote=quote, author_name=author, sort_order=i)
        for i, (tag, quote, author) in enumerate(testimonials)
    )


def seed_blog_posts(db):
    posts = [
        ("The Quiet Radicalism of Danish Modernism", "Essay", "copenhagen-essay"),
        ("Field Notes: Three Weeks in Rotterdam", "Journal", "rotterdam-journal"),
        ("A Traveler's Guide to Vienna's Secession Buildings", "Guide", "vienna-guide"),
        ("How the Chicago School Invented the Skyscraper", "History", "chicago-history"),
    ]
    base_date = datetime.datetime(2026, 4, 1, tzinfo=datetime.timezone.utc)
    db.add_all(
        models.BlogPost(
            title=title,
            image_url=_img(img_seed),
            tag=tag,
            url=f"https://example.com/blog/{img_seed}",
            published_at=base_date + datetime.timedelta(days=i * 10),
        )
        for i, (title, tag, img_seed) in enumerate(posts)
    )


def seed_news(db):
    articles = [
        ("New Tokyo Studio Tour Added for Autumn 2026", "tokyo-news"),
        ("Barcelona Modernism Tour Now Includes Casa Vicens", "barcelona-news"),
        ("Copenhagen Danish Modern Extended to Two Days", "copenhagen-news"),
    ]
    base_date = datetime.datetime(2026, 6, 1, tzinfo=datetime.timezone.utc)
    db.add_all(
        models.NewsArticle(
            image_url=_img(img_seed),
            title=title,
            body="Full details and booking information are available through our tour packages page.",
            url=f"https://example.com/news/{img_seed}",
            published_at=base_date + datetime.timedelta(days=i * 7),
        )
        for i, (title, img_seed) in enumerate(articles)
    )


def seed_events_info(db):
    categories = [
        ("Congresses", "Large-scale, multi-day congresses with plenary and breakout programming."),
        ("Conventions", "Trade and professional conventions with exhibition space requirements."),
        ("Fairs", "Public-facing fairs combining exhibitors, talks, and guided tours."),
        ("Seminars", "Focused, single-track seminars for 20-200 attendees."),
    ]
    db.add_all(
        models.EventCategory(title=title, body=body, sort_order=i) for i, (title, body) in enumerate(categories)
    )

    offers = [
        ("Congress locations", "Curated venues matched to your program size and format."),
        ("Design-forward hotels", "Accommodation partners selected for architectural relevance."),
        ("Guided site visits", "Expert-led tours integrated into your event schedule."),
        ("On-site logistics", "Full production support from registration to breakdown."),
    ]
    db.add_all(models.EventOffer(title=title, body=body, sort_order=i) for i, (title, body) in enumerate(offers))

    steps = [
        ("01", "Conceptualisation", "We define objectives, audience, and format with your team."),
        ("02", "Venue & partner selection", "We shortlist venues and partners against your brief."),
        ("03", "Program design", "We build the schedule, speaker list, and site-visit itinerary."),
        ("04", "On-site delivery", "Our team manages logistics throughout the event."),
        ("05", "Follow-up", "We debrief and share materials for future editions."),
    ]
    db.add_all(
        models.EventProcessStep(step_number=step, title=title, body=body, sort_order=i)
        for i, (step, title, body) in enumerate(steps)
    )


def seed_company_stats(db):
    stats = [
        ("Collaborators", "80"),
        ("Cities", "90"),
        ("Countries", "50"),
        ("Persons per year", "20,000"),
        ("Clients", "200"),
    ]
    db.add_all(
        models.CompanyStat(label=label, value=value, sort_order=i) for i, (label, value) in enumerate(stats)
    )


def run():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        clear_all(db)
        countries = seed_geography(db)
        seed_destinations(db, countries)
        seed_tours(db)
        seed_tour_packages(db)
        seed_reviews(db)
        seed_testimonials(db)
        seed_blog_posts(db)
        seed_news(db)
        seed_events_info(db)
        seed_company_stats(db)
        db.commit()
        print("Seed complete.")
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    run()
