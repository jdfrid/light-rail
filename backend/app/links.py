from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.geo import haversine_m, walk_minutes_from_meters
from app.models import Business, BusinessStationLink, Station


def rebuild_links_for_business(db: Session, business_id: int) -> None:
    bus = db.get(Business, business_id)
    if not bus:
        return
    db.execute(delete(BusinessStationLink).where(BusinessStationLink.business_id == business_id))
    stations = db.scalars(select(Station).where(Station.is_active == True)).all()
    scored: list[tuple[Station, float]] = []
    for st in stations:
        d = haversine_m(bus.lat, bus.lng, st.lat, st.lng)
        if d <= st.default_radius_m * 1.2:
            scored.append((st, d))
    scored.sort(key=lambda x: x[1])
    for st, d in scored[:3]:
        db.add(
            BusinessStationLink(
                business_id=bus.id,
                station_id=st.id,
                walk_minutes=walk_minutes_from_meters(d),
                distance_m=int(round(d)),
                confidence="estimated",
            )
        )
    db.commit()
