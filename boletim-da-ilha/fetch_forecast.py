#!/usr/bin/env python3
"""Coleta previsão (ondas, vento, maré) para o sul/leste de Florianópolis (Open-Meteo, gratuito)."""
import json, time, urllib.request, datetime as dt

WAVE_PT = (-27.80, -48.40)   # ponto offshore a SE da ilha
WIND_PT = (-27.72, -48.49)   # Campeche / Morro das Pedras
TZ = "America/Sao_Paulo"
DAYS = 5
H0, H1 = 5, 19

def get(url, tries=4):
    for i in range(tries):
        try:
            with urllib.request.urlopen(url, timeout=40) as r:
                return json.load(r)
        except Exception:
            if i == tries - 1: raise
            time.sleep(3 * (i + 1))

mar = get("https://marine-api.open-meteo.com/v1/marine?latitude=%s&longitude=%s" % WAVE_PT +
  "&hourly=wave_height,wave_period,wave_direction,swell_wave_height,swell_wave_period,swell_wave_direction,"
  "secondary_swell_wave_height,secondary_swell_wave_period,secondary_swell_wave_direction,"
  "wind_wave_height,wind_wave_period,wind_wave_direction"
  "&models=ncep_gfswave025,meteofrance_wave,ecmwf_wam&timezone=%s&forecast_days=%d" % (TZ, DAYS))
tide = get("https://marine-api.open-meteo.com/v1/marine?latitude=%s&longitude=%s" % WAVE_PT +
  "&hourly=sea_level_height_msl&timezone=%s&forecast_days=%d" % (TZ, DAYS))
wind = get("https://api.open-meteo.com/v1/forecast?latitude=%s&longitude=%s" % WIND_PT +
  "&hourly=wind_speed_10m,wind_direction_10m,wind_gusts_10m&models=ecmwf_ifs025,gfs_seamless,icon_seamless"
  "&wind_speed_unit=kn&timezone=%s&forecast_days=%d" % (TZ, DAYS))

times = mar["hourly"]["time"]
idx = [i for i, t in enumerate(times) if H0 <= int(t[11:13]) <= H1]
def col(src, key):
    v = src["hourly"].get(key)
    if v is None: return None
    return [None if v[i] is None else round(v[i], 2) for i in idx]

def wave(m, partitions=True):
    d = {"h": col(mar, "wave_height_" + m), "p": col(mar, "wave_period_" + m), "d": col(mar, "wave_direction_" + m)}
    if partitions:
        for k, pre in (("s1", "swell_wave"), ("s2", "secondary_swell_wave"), ("ww", "wind_wave")):
            d[k] = {"h": col(mar, f"{pre}_height_{m}"), "p": col(mar, f"{pre}_period_{m}"), "d": col(mar, f"{pre}_direction_{m}")}
    return d
def wnd(m):
    return {"s": col(wind, "wind_speed_10m_" + m), "d": col(wind, "wind_direction_10m_" + m), "g": col(wind, "wind_gusts_10m_" + m)}

assert wind["hourly"]["time"] == times and tide["hourly"]["time"] == times, "grades de tempo diferentes"
now = dt.datetime.now(dt.timezone(dt.timedelta(hours=-3))).strftime("%Y-%m-%dT%H:%M")
doc = {
  "updatedAt": now,
  "points": {"wave": WAVE_PT, "wind": WIND_PT},
  "t": [times[i] for i in idx],
  "wave": {"gfs": wave("ncep_gfswave025"), "mf": wave("meteofrance_wave"), "ec": wave("ecmwf_wam", False)},
  "wind": {"ec": wnd("ecmwf_ifs025"), "gfs": wnd("gfs_seamless"), "icon": wnd("icon_seamless")},
  "tide": col(tide, "sea_level_height_msl"),
}
json.dump(doc, open("forecast_latest.json", "w"), separators=(",", ":"))
print("ok", now, "horas:", len(doc["t"]))
