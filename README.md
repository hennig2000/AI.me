# AI.me

AI.me is a photo kiosk prototype for tourist spots, built as my undergraduate final project (TCC) in Information Systems at FURB (Blumenau, Brazil).

A visitor stands in front of the kiosk, picks a landmark of Blumenau (the City Hall or XV de Novembro Street), and takes a photo. A generative image model (Google Gemini) places the visitor into a fixed illustration of that landmark, and the result is framed as a "Grüße aus Blumenau" postcard souvenir. The kiosk then shows a QR code and a one-time code; the visitor opens the souvenir on their own phone, downloads it and can rate the experience. Visits are deleted automatically after 24 hours.

The interface is available in Portuguese, English, German, Spanish and Chinese.

## Structure

| Folder | What it is |
| --- | --- |
| `aime-web/` | Kiosk interface (plain HTML, CSS and JavaScript modules, no build step) |
| `phone/` | Page the visitor opens on their phone to download and rate the souvenir |
| `prototipo/` | Python API (FastAPI): sessions, image generation, souvenir composition, rate limiting |
| `Dockerfile` | Container image that serves all three from one origin |

## Running locally

Requires Python 3.13 and a Google Gemini API key.

```powershell
cd prototipo
py -3.13 -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
copy .env.example .env   # then set GOOGLE_API_KEY
.\run.ps1
```

On Linux or macOS, use `python3 -m venv .venv`, `.venv/bin/pip install -r requirements.txt` and `./run.sh`.

Then open `http://localhost:8000/totem/?dev`.

## Author

Pedro Hennig
