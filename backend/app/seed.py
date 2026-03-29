"""Seed demo data: Tel Aviv Red Line–style stations and sample businesses."""

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import Base, engine
from app.geo import haversine_m, walk_minutes_from_meters
from app.models import Business, BusinessStationLink, Category, Line, Station


def seed_if_empty(db: Session) -> None:
    if db.scalar(select(Line).limit(1)):
        return

    line = Line(
        name="הקו האדום",
        slug="red",
        color_hex="#E42313",
        sort_order=0,
        is_active=True,
    )
    db.add(line)
    db.flush()

    stations_data = [
        ("קריית אריה", "kiryat-arye", 32.0972, 34.8247),
        ("אהרון קציר", "aaron-katzir", 32.0918, 34.8392),
        ("שאול המלך", "shaul-hamelech", 32.0834, 34.7953),
        ("ארלוזורוב", "arlosoroff", 32.0825, 34.7921),
        ("שדרות ירושלים", "sderot-yerushalayim", 32.0801, 34.7805),
        ("הרכבת", "ha-rakevet", 32.0828, 34.7786),
        ("אלנבי", "allenby", 32.0689, 34.7747),
        ("קלישר", "kalisher", 32.0654, 34.7712),
    ]

    stations: list[Station] = []
    for i, (name, slug, lat, lng) in enumerate(stations_data):
        s = Station(
            line_id=line.id,
            name=name,
            slug=slug,
            lat=lat,
            lng=lng,
            default_radius_m=450,
            description=f"תחנת {name} לאורך מסלול הרכבת הקלה.",
            sort_order=i,
            is_active=True,
        )
        db.add(s)
        stations.append(s)
    db.flush()

    cats = [
        ("מסעדות", "restaurants", "utensils"),
        ("בתי קפה", "cafes", "coffee"),
        ("פארם ובתי מרקחת", "pharmacy", "pill"),
        ("חנויות נוחות", "convenience", "shopping-bag"),
        ("אופנה", "fashion", "shirt"),
    ]
    categories: list[Category] = []
    for i, (name, slug, icon) in enumerate(cats):
        c = Category(name=name, slug=slug, icon=icon, sort_order=i)
        db.add(c)
        categories.append(c)
    db.flush()

    businesses_spec = [
        {
            "name": "קפה ליד התחנה",
            "slug": "cafe-le-yad-ha-tachana",
            "short": "בית קפה עם ארוחות בוקר, מרחק הליכה קצר מתחנת הרכבת.",
            "full": "בית קפה משפחתי עם פינת ישיבה חיצונית. מתאים לעצירה לפני או אחרי נסיעה ברכבת.",
            "address": "רחוב ליד תחנת הרכבת, תל אביב",
            "lat": 32.0830,
            "lng": 34.7790,
            "cat": 1,
            "sponsored": False,
        },
        {
            "name": "מסעדת הדקה התאילנדית",
            "slug": "thai-minute",
            "short": "מטבח תאילנדי מהיר, 4 דקות מתחנת אלנבי.",
            "full": "תפריט עשיר עם אפשרות Takeaway. נגישות חלקית — יש מדרגה בכניסה.",
            "address": "ליד שוק הכרמל",
            "lat": 32.0695,
            "lng": 34.7735,
            "cat": 0,
            "sponsored": True,
        },
        {
            "name": "סופר נוחות 24/7",
            "slug": "super-24",
            "short": "חנות נוחות פתוחה סביב השעון ליד קו הרכבת.",
            "full": "מוצרים יומיומיים, משקאות וחטיפים. כניסה ברמת מדרכה.",
            "address": "רחוב ארלוזורוב",
            "lat": 32.0820,
            "lng": 34.7915,
            "cat": 3,
            "sponsored": False,
        },
        {
            "name": "פארם דוקטור לין",
            "slug": "pharm-lin",
            "short": "בית מרקחת עם ייעוץ פרמצבטי, נגיש מלא.",
            "full": "שירות משלוחים לתחנות סמוכות בתיאום מראש.",
            "address": "שדרות ירושלים",
            "lat": 32.0795,
            "lng": 34.7810,
            "cat": 2,
            "sponsored": False,
        },
        {
            "name": "בוטיק מודה",
            "slug": "mode-boutique",
            "short": "אופנה עירונית, 3 דקות מתחנת קלישר.",
            "full": "מבצעים ללקוחות המציגים כרטיס רכבת חודשי (דמו).",
            "address": "רחוב קלישר",
            "lat": 32.0658,
            "lng": 34.7708,
            "cat": 4,
            "sponsored": True,
        },
    ]

    for b in businesses_spec:
        bus = Business(
            name=b["name"],
            slug=b["slug"],
            description_short=b["short"],
            description_full=b["full"],
            address=b["address"],
            lat=b["lat"],
            lng=b["lng"],
            phone="03-5550000",
            website="https://example.co.il",
            whatsapp=None,
            category_id=categories[b["cat"]].id,
            is_published=True,
            is_sponsored=b["sponsored"],
            is_accessible=b["cat"] != 1,
            open_now=True,
        )
        db.add(bus)
    db.flush()

    all_stations = db.scalars(select(Station)).all()
    all_businesses = db.scalars(select(Business)).all()
    for bus in all_businesses:
        links: list[tuple[Station, float]] = []
        for st in all_stations:
            d = haversine_m(bus.lat, bus.lng, st.lat, st.lng)
            if d <= st.default_radius_m * 1.2:
                links.append((st, d))
        links.sort(key=lambda x: x[1])
        for st, d in links[:3]:
            wm = walk_minutes_from_meters(d)
            db.add(
                BusinessStationLink(
                    business_id=bus.id,
                    station_id=st.id,
                    walk_minutes=wm,
                    distance_m=int(round(d)),
                    confidence="estimated",
                )
            )

    db.commit()


def init_db() -> None:
    Base.metadata.create_all(bind=engine)
