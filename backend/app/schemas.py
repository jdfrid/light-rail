from pydantic import BaseModel, Field


class LineOut(BaseModel):
    id: int
    name: str
    slug: str
    color_hex: str
    station_count: int = 0

    model_config = {"from_attributes": True}


class StationBrief(BaseModel):
    id: int
    name: str
    slug: str
    lat: float
    lng: float

    model_config = {"from_attributes": True}


class StationOut(StationBrief):
    line_id: int
    default_radius_m: int
    description: str | None = None
    line: LineOut | None = None

    model_config = {"from_attributes": True}


class CategoryOut(BaseModel):
    id: int
    name: str
    slug: str
    icon: str | None = None

    model_config = {"from_attributes": True}


class NearestStationOut(BaseModel):
    station_id: int
    station_name: str
    station_slug: str
    walk_minutes: int
    distance_m: int


class BusinessListOut(BaseModel):
    id: int
    name: str
    slug: str
    description_short: str | None
    address: str | None
    lat: float
    lng: float
    category: CategoryOut
    is_sponsored: bool
    open_now: bool
    is_accessible: bool
    nearest: NearestStationOut | None = None

    model_config = {"from_attributes": True}


class BusinessDetailOut(BusinessListOut):
    description_full: str | None
    phone: str | None
    website: str | None
    whatsapp: str | None
    stations: list[NearestStationOut] = Field(default_factory=list)


class BusinessCreate(BaseModel):
    name: str
    slug: str
    description_short: str | None = None
    description_full: str | None = None
    address: str | None = None
    lat: float
    lng: float
    phone: str | None = None
    website: str | None = None
    whatsapp: str | None = None
    category_id: int
    is_published: bool = False
    is_sponsored: bool = False
    is_accessible: bool = False
    open_now: bool = True


class BusinessUpdate(BaseModel):
    name: str | None = None
    description_short: str | None = None
    description_full: str | None = None
    address: str | None = None
    lat: float | None = None
    lng: float | None = None
    phone: str | None = None
    website: str | None = None
    whatsapp: str | None = None
    category_id: int | None = None
    is_published: bool | None = None
    is_sponsored: bool | None = None
    is_accessible: bool | None = None
    open_now: bool | None = None
