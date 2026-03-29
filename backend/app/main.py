from pathlib import Path

from fastapi import Depends, FastAPI, Header, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, joinedload

from app.config import settings
from app.db import SessionLocal, get_db
from app.models import Business, BusinessStationLink, Category, Line, Station
from app.schemas import (
    BusinessCreate,
    BusinessDetailOut,
    BusinessListOut,
    BusinessUpdate,
    CategoryOut,
    LineOut,
    NearestStationOut,
    StationOut,
)
from app.links import rebuild_links_for_business
from app.seed import init_db, seed_if_empty


def create_app() -> FastAPI:
    init_db()
    db = SessionLocal()
    try:
        seed_if_empty(db)
    finally:
        db.close()

    app = FastAPI(title="רכבת קלה — API", version="0.1.0")

    origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins or ["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    def require_admin(authorization: str | None = Header(None)) -> None:
        if not authorization or not authorization.startswith("Bearer "):
            raise HTTPException(status_code=401, detail="נדרש אסימון ניהול")
        token = authorization.removeprefix("Bearer ").strip()
        if token != settings.admin_token:
            raise HTTPException(status_code=403, detail="אסימון לא תקף")

    def nearest_for_business(
        db: Session, bus: Business, station_id: int | None, line_id: int | None
    ) -> NearestStationOut | None:
        q = (
            select(BusinessStationLink)
            .options(joinedload(BusinessStationLink.station).joinedload(Station.line))
            .where(BusinessStationLink.business_id == bus.id)
        )
        links = db.scalars(q).all()
        if not links:
            return None
        if station_id is not None:
            for L in links:
                if L.station_id == station_id:
                    st = L.station
                    return NearestStationOut(
                        station_id=st.id,
                        station_name=st.name,
                        station_slug=st.slug,
                        walk_minutes=L.walk_minutes,
                        distance_m=L.distance_m,
                    )
        if line_id is not None:
            for L in links:
                if L.station.line_id == line_id:
                    st = L.station
                    return NearestStationOut(
                        station_id=st.id,
                        station_name=st.name,
                        station_slug=st.slug,
                        walk_minutes=L.walk_minutes,
                        distance_m=L.distance_m,
                    )
        L = min(links, key=lambda x: x.walk_minutes)
        st = L.station
        return NearestStationOut(
            station_id=st.id,
            station_name=st.name,
            station_slug=st.slug,
            walk_minutes=L.walk_minutes,
            distance_m=L.distance_m,
        )

    def stations_for_business(db: Session, bus: Business) -> list[NearestStationOut]:
        q = (
            select(BusinessStationLink)
            .options(joinedload(BusinessStationLink.station))
            .where(BusinessStationLink.business_id == bus.id)
            .order_by(BusinessStationLink.walk_minutes)
        )
        out: list[NearestStationOut] = []
        for L in db.scalars(q).all():
            st = L.station
            out.append(
                NearestStationOut(
                    station_id=st.id,
                    station_name=st.name,
                    station_slug=st.slug,
                    walk_minutes=L.walk_minutes,
                    distance_m=L.distance_m,
                )
            )
        return out

    @app.get("/api/health")
    def health():
        return {"ok": True}

    @app.get("/api/lines", response_model=list[LineOut])
    def list_lines(db: Session = Depends(get_db)):
        lines = db.scalars(select(Line).where(Line.is_active == True).order_by(Line.sort_order)).all()
        result: list[LineOut] = []
        for ln in lines:
            n = db.scalar(
                select(func.count())
                .select_from(Station)
                .where(Station.line_id == ln.id, Station.is_active == True)
            )
            n = int(n or 0)
            result.append(
                LineOut(
                    id=ln.id,
                    name=ln.name,
                    slug=ln.slug,
                    color_hex=ln.color_hex,
                    station_count=n,
                )
            )
        return result

    @app.get("/api/stations", response_model=list[StationOut])
    def list_stations(line_slug: str | None = None, db: Session = Depends(get_db)):
        q = select(Station).where(Station.is_active == True).options(joinedload(Station.line))
        if line_slug:
            q = q.join(Line).where(Line.slug == line_slug)
        q = q.order_by(Station.sort_order)
        rows = db.scalars(q).unique().all()
        out: list[StationOut] = []
        for st in rows:
            ln = st.line
            out.append(
                StationOut(
                    id=st.id,
                    line_id=st.line_id,
                    name=st.name,
                    slug=st.slug,
                    lat=st.lat,
                    lng=st.lng,
                    default_radius_m=st.default_radius_m,
                    description=st.description,
                    line=LineOut(
                        id=ln.id,
                        name=ln.name,
                        slug=ln.slug,
                        color_hex=ln.color_hex,
                        station_count=0,
                    ),
                )
            )
        return out

    @app.get("/api/stations/{slug}", response_model=StationOut)
    def get_station(slug: str, db: Session = Depends(get_db)):
        st = db.scalars(
            select(Station)
            .where(Station.slug == slug, Station.is_active == True)
            .options(joinedload(Station.line))
        ).first()
        if not st:
            raise HTTPException(status_code=404, detail="תחנה לא נמצאה")
        ln = st.line
        return StationOut(
            id=st.id,
            line_id=st.line_id,
            name=st.name,
            slug=st.slug,
            lat=st.lat,
            lng=st.lng,
            default_radius_m=st.default_radius_m,
            description=st.description,
            line=LineOut(
                id=ln.id,
                name=ln.name,
                slug=ln.slug,
                color_hex=ln.color_hex,
                station_count=0,
            ),
        )

    @app.get("/api/categories", response_model=list[CategoryOut])
    def list_categories(db: Session = Depends(get_db)):
        rows = db.scalars(select(Category).order_by(Category.sort_order)).all()
        return [CategoryOut.model_validate(c) for c in rows]

    @app.get("/api/businesses", response_model=list[BusinessListOut])
    def search_businesses(
        q: str | None = None,
        station_id: int | None = None,
        station_slug: str | None = None,
        line_slug: str | None = None,
        category_id: int | None = None,
        open_now: bool | None = None,
        sort: str = "relevance",
        db: Session = Depends(get_db),
    ):
        if station_slug and station_id is None:
            st = db.scalars(select(Station).where(Station.slug == station_slug)).first()
            if st:
                station_id = st.id
        line_id = None
        if line_slug:
            ln = db.scalars(select(Line).where(Line.slug == line_slug)).first()
            if ln:
                line_id = ln.id

        stmt = (
            select(Business)
            .where(Business.is_published == True)
            .options(joinedload(Business.category))
        )
        if q:
            like = f"%{q}%"
            stmt = stmt.where(
                or_(
                    Business.name.ilike(like),
                    Business.description_short.ilike(like),
                    Business.address.ilike(like),
                )
            )
        if category_id is not None:
            stmt = stmt.where(Business.category_id == category_id)
        if open_now is not None:
            stmt = stmt.where(Business.open_now == open_now)
        if station_id is not None:
            stmt = (
                stmt.join(BusinessStationLink)
                .where(BusinessStationLink.station_id == station_id)
                .distinct()
            )
        if line_id is not None:
            stmt = (
                stmt.join(BusinessStationLink)
                .join(Station)
                .where(Station.line_id == line_id)
                .distinct()
            )

        businesses = db.scalars(stmt).unique().all()

        def sort_key(b: Business):
            if sort == "walk" and station_id is not None:
                link = db.scalars(
                    select(BusinessStationLink).where(
                        BusinessStationLink.business_id == b.id,
                        BusinessStationLink.station_id == station_id,
                    )
                ).first()
                return (link.walk_minutes if link else 999, not b.is_sponsored)
            if sort == "sponsored":
                return (not b.is_sponsored, b.name)
            return (not b.is_sponsored, b.name)

        businesses = sorted(businesses, key=sort_key)

        out: list[BusinessListOut] = []
        for b in businesses:
            near = nearest_for_business(db, b, station_id, line_id)
            out.append(
                BusinessListOut(
                    id=b.id,
                    name=b.name,
                    slug=b.slug,
                    description_short=b.description_short,
                    address=b.address,
                    lat=b.lat,
                    lng=b.lng,
                    category=CategoryOut.model_validate(b.category),
                    is_sponsored=b.is_sponsored,
                    open_now=b.open_now,
                    is_accessible=b.is_accessible,
                    nearest=near,
                )
            )
        return out

    @app.get("/api/businesses/{slug}", response_model=BusinessDetailOut)
    def get_business(slug: str, db: Session = Depends(get_db)):
        b = db.scalars(
            select(Business)
            .where(Business.slug == slug, Business.is_published == True)
            .options(joinedload(Business.category))
        ).first()
        if not b:
            raise HTTPException(status_code=404, detail="עסק לא נמצא")
        sts = stations_for_business(db, b)
        near = sts[0] if sts else None
        return BusinessDetailOut(
            id=b.id,
            name=b.name,
            slug=b.slug,
            description_short=b.description_short,
            description_full=b.description_full,
            address=b.address,
            lat=b.lat,
            lng=b.lng,
            phone=b.phone,
            website=b.website,
            whatsapp=b.whatsapp,
            category=CategoryOut.model_validate(b.category),
            is_sponsored=b.is_sponsored,
            open_now=b.open_now,
            is_accessible=b.is_accessible,
            nearest=near,
            stations=sts,
        )

    @app.get("/api/stations/{slug}/businesses", response_model=list[BusinessListOut])
    def businesses_by_station(
        slug: str,
        sort: str = Query("walk"),
        db: Session = Depends(get_db),
    ):
        return search_businesses(station_slug=slug, sort=sort, db=db)

    @app.post("/api/admin/businesses", dependencies=[Depends(require_admin)])
    def admin_create_business(body: BusinessCreate, db: Session = Depends(get_db)):
        if db.scalars(select(Business).where(Business.slug == body.slug)).first():
            raise HTTPException(status_code=400, detail="slug כבר קיים")
        b = Business(**body.model_dump())
        db.add(b)
        db.commit()
        db.refresh(b)
        rebuild_links_for_business(db, b.id)
        return {"id": b.id, "slug": b.slug}

    @app.patch("/api/admin/businesses/{business_id}", dependencies=[Depends(require_admin)])
    def admin_update_business(
        business_id: int, body: BusinessUpdate, db: Session = Depends(get_db)
    ):
        b = db.get(Business, business_id)
        if not b:
            raise HTTPException(status_code=404, detail="לא נמצא")
        data = body.model_dump(exclude_unset=True)
        changed_geo = "lat" in data or "lng" in data
        for k, v in data.items():
            setattr(b, k, v)
        db.commit()
        if changed_geo:
            rebuild_links_for_business(db, business_id)
        return {"ok": True}

    dist = Path(settings.frontend_dist).resolve() if settings.frontend_dist.strip() else None
    if dist and dist.is_dir():
        assets_dir = dist / "assets"
        index_file = dist / "index.html"
        if assets_dir.is_dir():
            app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="fe_assets")

        @app.get("/")
        def fe_index():
            return FileResponse(index_file)

        @app.get("/{full_path:path}")
        def fe_spa(full_path: str):
            if full_path.startswith("api"):
                raise HTTPException(status_code=404, detail="Not found")
            target = (dist / full_path).resolve()
            try:
                target.relative_to(dist)
            except ValueError:
                raise HTTPException(status_code=404, detail="Not found")
            if target.is_file():
                return FileResponse(target)
            return FileResponse(index_file)

    return app


app = create_app()
