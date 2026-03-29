import { useEffect } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import { Link } from "react-router-dom";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

function FitBounds({ points }) {
  const map = useMap();
  useEffect(() => {
    if (!points?.length) return;
    const b = L.latLngBounds(points.map((p) => [p.lat, p.lng]));
    map.fitBounds(b, { padding: [40, 40], maxZoom: 16 });
  }, [map, points]);
  return null;
}

export default function MapView({ center, zoom = 13, stations = [], businesses = [], height = "320px" }) {
  const stationPts = stations.map((s) => ({ lat: s.lat, lng: s.lng }));
  const busPts = businesses.map((b) => ({ lat: b.lat, lng: b.lng }));
  const all = [...stationPts, ...busPts];

  return (
    <div className="rounded-xl overflow-hidden border border-slate-200 shadow-sm" style={{ height }}>
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={zoom}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {all.length > 1 && <FitBounds points={all} />}
        {stations.map((s) => (
          <Marker key={`s-${s.id}`} position={[s.lat, s.lng]}>
            <Popup>
              <strong>{s.name}</strong>
              <br />
              <Link to={`/station/${s.slug}`}>עמוד תחנה</Link>
            </Popup>
          </Marker>
        ))}
        {businesses.map((b) => (
          <Marker key={`b-${b.id}`} position={[b.lat, b.lng]}>
            <Popup>
              <strong>{b.name}</strong>
              <br />
              <Link to={`/business/${b.slug}`}>כרטיס עסק</Link>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
