#!/usr/bin/env python3
"""NAVOX cloud mode: runs on GitHub Actions, even when the phone is off.

Reads navox-cloud/tasks.json, runs the tasks that are due (times in IST), and pushes the
result to the phone through ntfy.sh. Uses only the Python standard library.

Secrets (repo Settings -> Secrets and variables -> Actions):
  NTFY_TOPIC    your private ntfy topic (same as in the NAVOX app -> Settings -> Cloud mode)
  GROQ_API_KEY  free key from console.groq.com (needed for 'ask' tasks and the AI motivation line)
If NTFY_TOPIC is missing the script exits quietly with status 0.
"""
import datetime as dt
import json
import os
import random
import re
import sys
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
STATE = os.environ.get("NAVOX_STATE", os.path.join(HERE, "state.json"))
IST = dt.timezone(dt.timedelta(hours=5, minutes=30))
WINDOW_H = 4  # a task can still run up to 4 hours after its time (GitHub cron can be late)
GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"

LINES = [
    "Small steps every day build big results.",
    "Discipline beats motivation. Start with one task.",
    "Your future is created by what you do today, not tomorrow.",
    "Focus on progress, not perfection.",
    "Hard work in silence, let success make the noise.",
    "Every expert was once a beginner. Keep going.",
    "Do the hardest thing first, the rest of the day gets easier.",
]


def log(*a):
    print("[navox-cloud]", *a, flush=True)


def http(url, data=None, headers=None, timeout=60):
    req = urllib.request.Request(url, data=data, headers=headers or {}, method="POST" if data is not None else "GET")
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read().decode("utf-8", "replace")


def groq(key, system, user, model, max_tokens=500):
    body = json.dumps({"model": model, "max_tokens": max_tokens, "temperature": 0.5,
                       "messages": [{"role": "system", "content": system}, {"role": "user", "content": user}]}).encode()
    out = http(GROQ_URL, body, {"content-type": "application/json", "authorization": "Bearer " + key,
                                "user-agent": "navox-cloud/1.0"}, timeout=90)
    txt = json.loads(out)["choices"][0]["message"].get("content") or ""
    txt = re.sub(r"(?s)<think>.*?</think>", "", txt)
    return txt.replace("**", "").strip()


def ask_live(key, prompt):
    """groq/compound has built-in web search; fall back to llama without live data and say so."""
    sys_p = ("You are NAVOX AI, a personal AI agent built by Naveen Kumar. Today is "
             + dt.datetime.now(IST).strftime("%A %d %B %Y") + " (India). Use live web results. "
             "Plain text, no markdown tables, at most 5 short sentences, numbers first, prices in INR.")
    try:
        t = groq(key, sys_p, prompt, "groq/compound", 600)
        if t:
            return t
    except Exception as e:  # noqa: BLE001
        log("compound failed:", str(e)[:200])
    t = groq(key, sys_p, prompt, "llama-3.3-70b-versatile", 500)
    return t + "\n(No live web data was available, so this may be out of date.)"


WMO = {0: "clear skies", 1: "mainly clear", 2: "partly cloudy", 3: "overcast", 45: "foggy", 48: "foggy"}


def wmo(c):
    if c in WMO:
        return WMO[c]
    if 51 <= c <= 57:
        return "light drizzle"
    if 61 <= c <= 67:
        return "rain"
    if 80 <= c <= 82:
        return "rain showers"
    if c >= 95:
        return "thunderstorms"
    return ""


def weather(city):
    u = ("https://api.open-meteo.com/v1/forecast?latitude=%.4f&longitude=%.4f&current=temperature_2m,weather_code"
         "&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%%2FKolkata&forecast_days=1"
         % (city["lat"], city["lon"]))
    d = json.loads(http(u, timeout=20))
    cur, day = d["current"], d.get("daily", {})
    s = "%s: %d°C, %s" % (city["name"], round(cur["temperature_2m"]), wmo(int(cur.get("weather_code", -1))) or "")
    try:
        s += ". High %d°, low %d°" % (round(day["temperature_2m_max"][0]), round(day["temperature_2m_min"][0]))
        rp = day.get("precipitation_probability_max", [None])[0]
        if rp is not None and rp >= 20:
            s += ". Rain chance %d%%" % rp
    except Exception:  # noqa: BLE001
        pass
    return s + "."


def brief(key, city):
    now = dt.datetime.now(IST)
    parts = ["Good morning sir! Shubhodayam.", "Today is " + now.strftime("%A, %d %B %Y") + "."]
    try:
        parts.append(weather(city))
    except Exception as e:  # noqa: BLE001
        log("weather failed:", e)
        parts.append("Weather is not available right now.")
    line = random.choice(LINES)
    if key:
        try:
            t = groq(key, "You are NAVOX AI built by Naveen Kumar. Write ONE short original motivational line (max 20 words) "
                     "for a young person in India starting the day. No quotes, no emojis.", "Today is " + now.strftime("%A %d %B"),
                     "llama-3.3-70b-versatile", 60)
            if t:
                line = t.strip().strip('"')
        except Exception as e:  # noqa: BLE001
            log("motivation via Groq failed:", str(e)[:120])
    parts.append(line)
    return "NAVOX morning brief", " ".join(parts)


def push(topic, title, text, tags="robot"):
    http("https://ntfy.sh/" + topic, text.encode("utf-8"),
         {"Title": title.encode("ascii", "ignore").decode() or "NAVOX", "Tags": tags, "content-type": "text/plain; charset=utf-8"},
         timeout=30)


def load(p, default):
    try:
        with open(p, encoding="utf-8") as f:
            return json.load(f)
    except Exception:  # noqa: BLE001
        return default


def main():
    topic = (os.environ.get("NTFY_TOPIC") or "").strip()
    key = (os.environ.get("GROQ_API_KEY") or "").strip()
    force = (os.environ.get("NAVOX_FORCE") or "").strip()
    out = os.environ.get("GITHUB_OUTPUT")
    if not topic:
        log("NTFY_TOPIC secret is not set - cloud mode is off. Nothing to do.")
        return 0
    if not re.fullmatch(r"[A-Za-z0-9_-]{6,64}", topic):
        log("NTFY_TOPIC looks invalid (use 6-64 letters, numbers, - or _). Nothing sent.")
        return 0
    cfg = load(os.path.join(HERE, "tasks.json"), {})
    city = cfg.get("city") or {"name": "Guntur", "lat": 16.3067, "lon": 80.4365}
    state = load(STATE, {})
    now = dt.datetime.now(IST)
    today = now.strftime("%Y-%m-%d")
    changed = False
    for t in cfg.get("tasks", []):
        tid = str(t.get("id") or "")
        if not tid or not t.get("enabled", True):
            continue
        try:
            hh, mm = [int(x) for x in str(t.get("time", "07:00")).split(":")[:2]]
        except Exception:  # noqa: BLE001
            log("bad time for", tid)
            continue
        slot = now.replace(hour=hh, minute=mm, second=0, microsecond=0)
        forced = force in ("all", tid)
        due = slot <= now < slot + dt.timedelta(hours=WINDOW_H) and state.get(tid) != today
        if not (due or forced):
            continue
        try:
            if t.get("type") == "brief":
                title, text = brief(key, city)
            elif t.get("type") == "ask":
                if not key:
                    log("GROQ_API_KEY not set - skipping", tid)
                    continue
                title, text = t.get("title") or "NAVOX task", ask_live(key, t.get("prompt") or tid)
            else:
                log("unknown type for", tid)
                continue
            push(topic, title, text)
            log("sent", tid)
            if due:
                state[tid] = today
                changed = True
        except Exception as e:  # noqa: BLE001  never fail the workflow for one task
            log("task", tid, "failed:", str(e)[:200])
    if changed:
        with open(STATE, "w", encoding="utf-8") as f:
            json.dump(state, f)
    if out:
        with open(out, "a") as f:
            f.write("changed=%s\n" % ("true" if changed else "false"))
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as e:  # noqa: BLE001
        log("unexpected error:", e)
        sys.exit(0)
