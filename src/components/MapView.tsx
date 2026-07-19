import { useEffect, useRef, useState, useMemo } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Search, MapPin, Loader2, Navigation, X } from "lucide-react";
import type { MapLocation } from "@/store/dateStore";
import { useToast } from "@/components/Toast";
import { dateConfig } from "@/data/dateConfig";

delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })
  ._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

interface MapViewProps {
  location: MapLocation | null;
  onLocationChange: (loc: MapLocation) => void;
  height?: number;
}

interface AmapPlaceResult {
  id: string;
  name: string;
  type: string;
  location: string;
  address: string;
  adcode: string;
  cityname: string;
  district: string;
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit & { timeout?: number } = {},
) {
  const { timeout = 5000, ...rest } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(url, { ...rest, signal: controller.signal });
    return res;
  } finally {
    clearTimeout(timer);
  }
}

export default function MapView({
  location,
  onLocationChange,
  height = 240,
}: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const { showToast } = useToast();

  const [searchText, setSearchText] = useState("");
  const [geocoding, setGeocoding] = useState(false);
  const [searching, setSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<AmapPlaceResult[]>([]);

  useEffect(() => {
    const q = searchText.trim();
    if (!q || !dateConfig.amapKey) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await fetchWithTimeout(
          `https://restapi.amap.com/v3/place/text?key=${dateConfig.amapKey}&keywords=${encodeURIComponent(q)}&output=json&citylimit=false&offset=8`,
          { timeout: 4000 },
        );
        const data = await res.json();
        if (data.status === "1" && data.pois && data.pois.length > 0) {
          setSuggestions(data.pois);
        } else {
          setSuggestions([]);
        }
      } catch {
        setSuggestions([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchText]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const defaultCenter: L.LatLngExpression = [39.9087, 116.3975];
    const initialCenter = location
      ? ([location.lat, location.lng] as L.LatLngExpression)
      : defaultCenter;

    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom: location ? 15 : 11,
      zoomControl: true,
      attributionControl: false,
    });

    L.tileLayer(
      "https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}",
      {
        subdomains: ["1", "2", "3", "4"],
        maxZoom: 18,
      },
    ).addTo(map);

    map.on("click", (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;
      setMarker(lat, lng);
      const addr = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
      onLocationChange({ lat, lng, address: addr });
      void reverseGeocode(lat, lng);
    });

    mapRef.current = map;

    if (location) {
      setMarker(location.lat, location.lng);
    }

    setTimeout(() => {
      map.invalidateSize();
    }, 200);

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setMarker = (lat: number, lng: number) => {
    if (!mapRef.current) return;
    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
    } else {
      markerRef.current = L.marker([lat, lng]).addTo(mapRef.current);
    }
    mapRef.current.panTo([lat, lng]);
  };

  /** 高德逆地理编码（坐标转地址） */
  const amapReverseGeocode = async (lat: number, lng: number) => {
    if (!dateConfig.amapKey) return null;
    try {
      const res = await fetchWithTimeout(
        `https://restapi.amap.com/v3/geocode/regeo?key=${dateConfig.amapKey}&location=${lng},${lat}&output=json&radius=10&extensions=base`,
        { timeout: 4000 },
      );
      const data = await res.json();
      if (data.status === "1" && data.regeocode?.formatted_address) {
        return data.regeocode.formatted_address;
      }
    } catch {
      // ignore
    }
    return null;
  };

  /** 高德地理编码（地址转坐标） */
  const amapGeocode = async (query: string) => {
    if (!dateConfig.amapKey) return null;
    try {
      const res = await fetchWithTimeout(
        `https://restapi.amap.com/v3/geocode/geo?key=${dateConfig.amapKey}&address=${encodeURIComponent(query)}&output=json`,
        { timeout: 4000 },
      );
      const data = await res.json();
      if (data.status === "1" && data.geocodes && data.geocodes.length > 0) {
        const loc = data.geocodes[0];
        return {
          lat: parseFloat(loc.location.split(",")[1]),
          lng: parseFloat(loc.location.split(",")[0]),
          address: loc.formatted_address || loc.address,
        };
      }
    } catch {
      // ignore
    }
    return null;
  };

  /** 反向地理编码：优先高德，失败用 Nominatim，最后用经纬度 */
  const reverseGeocode = async (lat: number, lng: number) => {
    setGeocoding(true);
    try {
      const amapAddr = await amapReverseGeocode(lat, lng);
      if (amapAddr) {
        onLocationChange({ lat, lng, address: amapAddr });
        return;
      }
      const res = await fetchWithTimeout(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1&accept-language=zh-CN`,
        {
          headers: { "Accept-Language": "zh-CN" },
          timeout: 5000,
        },
      );
      if (!res.ok) throw new Error("network error");
      const data = await res.json();
      if (data.display_name) {
        onLocationChange({ lat, lng, address: data.display_name });
      }
    } catch {
      // 保持经纬度地址，不打扰用户
    } finally {
      setGeocoding(false);
    }
  };

  /** 搜索：使用高德POI搜索 */
  const handleSearch = async () => {
    const query = searchText.trim();
    if (!query) return;
    setSearching(true);
    setShowSuggestions(false);

    try {
      if (!dateConfig.amapKey) {
        showToast("请先配置高德地图API Key", "warning");
        setSearching(false);
        return;
      }

      const res = await fetchWithTimeout(
        `https://restapi.amap.com/v3/place/text?key=${dateConfig.amapKey}&keywords=${encodeURIComponent(query)}&output=json&citylimit=false&offset=1`,
        { timeout: 4000 },
      );
      const data = await res.json();
      if (data.status === "1" && data.pois && data.pois.length > 0) {
        const place = data.pois[0];
        const [lng, lat] = place.location.split(",").map(Number);
        const addr = place.address ? `${place.cityname}${place.district}${place.address}` : place.name;
        setMarker(lat, lng);
        if (mapRef.current) mapRef.current.setZoom(16);
        onLocationChange({ lat, lng, address: addr });
        showToast("找到啦～", "success", 1500);
      } else {
        const geocodeRes = await amapGeocode(query);
        if (geocodeRes) {
          setMarker(geocodeRes.lat, geocodeRes.lng);
          if (mapRef.current) mapRef.current.setZoom(16);
          onLocationChange({
            lat: geocodeRes.lat,
            lng: geocodeRes.lng,
            address: geocodeRes.address,
          });
          showToast("找到啦～", "success", 1500);
        } else {
          showToast("没找到这个地方，试试更具体的名称？", "warning");
        }
      }
    } catch {
      showToast("搜索失败，请检查网络或稍后重试", "warning");
    } finally {
      setSearching(false);
    }
  };

  const handlePickSuggestion = (place: AmapPlaceResult) => {
    const [lng, lat] = place.location.split(",").map(Number);
    const addr = place.address ? `${place.cityname}${place.district || ""}${place.address}` : place.name;
    setSearchText(place.name);
    setShowSuggestions(false);
    setMarker(lat, lng);
    if (mapRef.current) mapRef.current.setZoom(16);
    onLocationChange({ lat, lng, address: addr });
    showToast(`已选：${place.name}`, "success", 1200);
  };

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      showToast("你的浏览器不支持定位功能~", "warning");
      return;
    }
    setGeocoding(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setMarker(latitude, longitude);
        if (mapRef.current) mapRef.current.setZoom(16);
        onLocationChange({
          lat: latitude,
          lng: longitude,
          address: `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
        });
        void reverseGeocode(latitude, longitude);
        showToast("已定位到你的位置～", "success", 1500);
      },
      (err) => {
        setGeocoding(false);
        const messages: Record<number, string> = {
          1: "定位失败：请允许浏览器获取你的位置",
          2: "定位失败：位置信息不可用",
          3: "定位超时：请稍后再试",
        };
        showToast(messages[err.code] || "定位失败，请手动选择位置", "warning");
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 },
    );
  };

  const clearSearch = () => {
    setSearchText("");
    setShowSuggestions(false);
  };

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-pink-200 bg-white shadow-sm">
      <div className="relative border-b border-pink-100 p-2">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-300" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
              placeholder="搜索地点，如：人民广场"
              className="w-full rounded-full bg-pink-50/50 py-2 pl-9 pr-8 text-sm text-gray-700 outline-none placeholder:text-gray-300 focus:bg-white focus:ring-2 focus:ring-pink-100"
            />
            {searchText && (
              <button
                onClick={clearSearch}
                className="absolute right-2 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full text-gray-300 hover:text-gray-500"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
          <button
            onClick={handleSearch}
            disabled={searching || !searchText.trim()}
            className="flex h-8 items-center gap-1 rounded-full bg-pink-400 px-3 text-xs font-medium text-white transition-colors hover:bg-pink-500 disabled:opacity-50"
          >
            {searching ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Search className="h-3 w-3" />
            )}
            搜索
          </button>
          <button
            onClick={handleLocateMe}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-pink-400 text-white transition-colors hover:bg-pink-500 active:scale-95"
            aria-label="我的位置"
            title="我的位置"
          >
            <Navigation className="h-4 w-4" />
          </button>
        </div>

        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute left-2 right-2 top-full z-20 mt-1 max-h-48 overflow-y-auto rounded-xl bg-white shadow-lg ring-1 ring-pink-100">
            {suggestions.map((p) => (
              <button
                key={p.id}
                onClick={() => handlePickSuggestion(p)}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-pink-50"
              >
                <MapPin className="h-4 w-4 text-pink-400" />
                <div className="flex-1 min-w-0">
                  <p className="truncate font-medium">{p.name}</p>
                  <p className="text-xs text-gray-400 truncate">
                    {p.cityname}{p.district}{p.address || ""}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <div
        ref={containerRef}
        style={{ height: `${height}px`, width: "100%" }}
        className="z-0 cursor-crosshair"
      />

      <div className="flex items-start gap-2 border-t border-pink-100 bg-pink-50/30 p-3">
        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-pink-500" />
        <div className="flex-1 min-w-0">
          {geocoding && location ? (
            <p className="text-xs leading-relaxed text-gray-700 break-words">
              {location.address}
              <span className="ml-1 inline-flex items-center gap-0.5 text-pink-400">
                <Loader2 className="h-3 w-3 animate-spin" />
                解析中
              </span>
            </p>
          ) : location ? (
            <p className="text-xs leading-relaxed text-gray-700 break-words">
              {location.address}
              <span className="ml-1 text-gray-300">
                ({location.lat.toFixed(4)}, {location.lng.toFixed(4)})
              </span>
            </p>
          ) : (
            <p className="text-xs text-gray-400">
              👆 点击地图选点，或使用搜索 / 定位
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
