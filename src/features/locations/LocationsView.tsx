import React, { useState } from "react";
import { MapPin, Phone, Clock, Navigation, CheckCircle, Search } from "lucide-react";
import { useApp } from "../../context/AppContext";

export const LocationsView: React.FC = () => {
  const { cmsStores } = useApp();
  const [filterDriveThru, setFilterDriveThru] = useState(false);
  const [searchLocation, setSearchLocation] = useState("");

  const filteredStores = cmsStores
    .filter((store) => store.status === "Published")
    .filter((store) => {
      if (filterDriveThru && !store.isDriveThru) return false;
      if (
        searchLocation.trim() &&
        !store.name.toLowerCase().includes(searchLocation.toLowerCase()) &&
        !store.address.toLowerCase().includes(searchLocation.toLowerCase())
      ) {
        return false;
      }
      return true;
    });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-950 via-zinc-900 to-amber-900 border border-amber-800/40 rounded-3xl p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-extrabold tracking-widest text-amber-400 uppercase">
            COFFEEVERSE OUTLETS & ROASTERY STORES
          </span>
          <h1 className="text-3xl font-black font-display mt-1">Lokasi Outlet Cafe & Roastery</h1>
          <p className="text-xs text-zinc-300 mt-2 max-w-xl">
            Nikmati suasana coffee shop modern dengan konsep minimalist warm, area indoor/outdoor ber-AC, serta layanan Drive-Thru cepat.
          </p>
        </div>

        {/* Filter & Search */}
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Cari kota, wilayah, jalan..."
            value={searchLocation}
            onChange={(e) => setSearchLocation(e.target.value)}
            className="bg-zinc-950/80 border border-zinc-700 rounded-2xl px-4 py-2.5 text-xs text-white placeholder-zinc-400 focus:outline-none focus:border-amber-500"
          />
          <button
            onClick={() => setFilterDriveThru(!filterDriveThru)}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all ${
              filterDriveThru
                ? "bg-amber-500 text-zinc-950 shadow-md"
                : "bg-zinc-900 text-zinc-300 border border-zinc-700"
            }`}
          >
            🚗 Drive-Thru Only
          </button>
        </div>
      </div>

      {/* Store Cards List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {filteredStores.map((store) => (
          <div
            key={store.id}
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm hover:shadow-xl transition-all space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-black text-zinc-900 dark:text-white font-display">{store.name}</h3>
                  <p className="text-xs text-amber-600 dark:text-amber-400 font-bold mt-0.5">
                    Jarak Estimasi: {store.distanceKm ? `${store.distanceKm} km` : "Dekat"}
                  </p>
                </div>
              </div>

              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed flex items-start gap-1.5">
                <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                {store.address}
              </p>

              <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-2xl border border-zinc-100 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-300 space-y-1">
                <p className="font-semibold flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-amber-500" /> {store.hours}
                </p>
                <p className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-amber-500" /> {store.phone}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {store.isDriveThru && (
                  <span className="bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full">
                    🚗 Drive-Thru
                  </span>
                )}
                {store.hasSeating && (
                  <span className="bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full">
                    🪑 Dine-in & Outdoor
                  </span>
                )}
              </div>
            </div>

            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(store.address)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold py-3 rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-sm transition-colors mt-2"
            >
              <Navigation className="w-4 h-4" />
              <span>Buka Petunjuk Arah (Google Maps)</span>
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};
