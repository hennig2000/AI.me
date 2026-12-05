"""Emoldura a ilustração gerada como um cartão. A moldura, o texto e o relógio são
desenhados aqui, e não pela IA, para o local e a hora saírem exatos e sem custo."""

from __future__ import annotations

import io
import logging
import math
import os
from datetime import datetime

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

from ..models.points import Point
from ..settings import BACKGROUNDS_DIR, BRAND, CITY, GREETING, TIMEZONE

logger = logging.getLogger(__name__)

# Paleta: os mesmos valores de aime-web/js/views/theme.js, para que o souvenir
# que o visitante leva e a tela que o produziu formem um só cartaz.
PAPER = (244, 231, 206)
INK = (38, 24, 18)
INK_SOFT = (86, 60, 44)
BRICK = (166, 30, 34)
GOLD = (176, 122, 24)
# A marca "AI.me", à parte do cartaz: um preto neutro e um azul-claro.
BRAND_INK = (24, 24, 27)
BRAND_BLUE = (58, 143, 204)

# Os ponteiros do relógio, no branco das fachadas: um detalhe para quem
# reparar, e não um elemento a mais na imagem.
CLOCK_HANDS = (240, 233, 218)
# Os ponteiros só aparecem se a fração CLOCK_MIN_VISIBLE da área conferida (em raios
# do mostrador) diferir do fundo menos que CLOCK_TOLERANCE, de 0 a 255.
CLOCK_TOLERANCE = 30
CLOCK_CHECK_RADIUS = 1.5
CLOCK_MIN_VISIBLE = 0.95

# Os idiomas do totem: a legenda sai no idioma da visita, e a saudação, sempre em alemão.
LANGUAGES = ("pt", "en", "de", "es", "zh")

MONTHS = {
    "pt": ["janeiro", "fevereiro", "março", "abril", "maio", "junho",
           "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"],
    "en": ["January", "February", "March", "April", "May", "June",
           "July", "August", "September", "October", "November", "December"],
    "de": ["Januar", "Februar", "März", "April", "Mai", "Juni",
           "Juli", "August", "September", "Oktober", "November", "Dezember"],
    "es": ["enero", "febrero", "marzo", "abril", "mayo", "junio",
           "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
}

# Fontes em ordem de preferência: as do Windows, na execução local, e as que o
# Dockerfile instala. O chinês precisa de uma fonte com ideogramas.
SERIF = ["georgiab.ttf", "georgia.ttf", "times.ttf", "DejaVuSerif-Bold.ttf"]
SERIF_LIGHT = ["georgia.ttf", "times.ttf", "DejaVuSerif.ttf"]
SERIF_ITALIC = ["georgiai.ttf", "timesi.ttf", "DejaVuSerif-Italic.ttf", "DejaVuSerif.ttf"]
SANS_BOLD = ["segoeuib.ttf", "arialbd.ttf", "DejaVuSans-Bold.ttf"]
SANS = ["segoeui.ttf", "arial.ttf", "DejaVuSans.ttf"]
CJK = ["msyh.ttc", "wqy-microhei.ttc"]
FONT_DIRS = [
    "C:/Windows/Fonts",
    "/usr/share/fonts/truetype/dejavu",
    "/usr/share/fonts/truetype/liberation",
    "/usr/share/fonts/truetype/wqy",
]


def _font_path(candidates: list[str]) -> str | None:
    """O caminho da primeira fonte da lista que existe nesta máquina."""
    for file_name in candidates:
        for folder in FONT_DIRS:
            path = os.path.join(folder, file_name)
            if os.path.exists(path):
                return path
    return None


def _load_font(candidates: list[str], size: int):
    """A primeira fonte disponível da lista. Sem nenhuma, o Pillow usa uma fonte bitmap
    minúscula e o texto fica ilegível, por isso o aviso no log."""
    for file_name in candidates:
        path = _font_path([file_name])
        if path:
            try:
                return ImageFont.truetype(path, size)
            except OSError:
                continue
    logger.warning(
        "no font found in %s (looked for %s) -- the souvenir text will be "
        "unreadable. In the container, install fonts-dejavu-core.",
        FONT_DIRS, candidates,
    )
    return ImageFont.load_default()


def _emblem(draw: ImageDraw.ImageDraw, center: float, y: float, width: int, key: str) -> None:
    """O emblema entre a ilustração e a legenda: o coração da Prefeitura, desenhado com
    formas porque a fonte do contêiner pode não ter o ❤, ou um fio duplo."""
    thickness = max(3, int(width * 0.0045))
    half = width * 0.17

    def rule(to_x: float, from_x: float) -> None:
        draw.line([from_x, y, to_x, y], fill=BRICK, width=thickness)

    if key == "prefeitura":
        radius = width * 0.0125
        for side in (-1, 1):
            cx = center + side * radius * 0.9
            cy = y - radius * 0.45
            draw.ellipse([cx - radius, cy - radius, cx + radius, cy + radius], fill=BRICK)
        draw.polygon(
            [(center - radius * 1.82, y - radius * 0.15),
             (center + radius * 1.82, y - radius * 0.15),
             (center, y + radius * 1.9)],
            fill=BRICK,
        )
        gap = radius * 1.9 + width * 0.022
        rule(center - half, center - gap)
        rule(center + gap, center + half)
        return

    rule(center + half, center - half)
    draw.line(
        [center - half * 0.6, y + thickness * 3, center + half * 0.6, y + thickness * 3],
        fill=GOLD, width=max(2, thickness // 2),
    )


def _date(when: datetime, language: str) -> str:
    """A data por extenso, como se escreve em cada idioma."""
    if language == "zh":
        return f"{when.year}年{when.month}月{when.day}日"
    month = MONTHS[language][when.month - 1]
    if language == "en":
        return f"{month} {when.day}, {when.year}"
    if language == "de":
        return f"{when.day}. {month} {when.year}"
    return f"{when.day} de {month} de {when.year}"  # português e espanhol


def _spaced_text(draw, center_x: float, y: float, text: str, font, color, spacing: float = 0) -> float:
    """Texto centrado em ``center_x``, com espaço extra entre os caracteres; devolve a largura total."""
    widths = [draw.textlength(character, font=font) for character in text]
    total = sum(widths) + spacing * (len(text) - 1)
    x = center_x - total / 2
    for character, character_width in zip(text, widths):
        draw.text((x, y), character, font=font, fill=color)
        x += character_width + spacing
    return total


def _spaced_width(draw, text: str, font, spacing: float) -> float:
    """A largura que ``_spaced_text`` ocupa com o mesmo texto, fonte e espaçamento."""
    return sum(draw.textlength(character, font=font) for character in text) + spacing * (len(text) - 1)


def _brand(draw: ImageDraw.ImageDraw, right_x: float, middle_y: float, size: int) -> None:
    """A marca no canto de baixo, alinhada à direita, sem serifa, como no totem:
    o "AI" em preto e o resto (".me") em azul-claro, mais leve."""
    lead, dot, rest = BRAND.partition(".")
    parts = [(lead, _load_font(SANS_BOLD, size), BRAND_INK), (dot + rest, _load_font(SANS, size), BRAND_BLUE)]
    x = right_x - sum(draw.textlength(text, font=font) for text, font, _ in parts)
    # As duas fontes dividem a linha de base, e as maiúsculas ficam centradas.
    cap_top = draw.textbbox((0, 0), lead or BRAND, font=parts[0][1], anchor="ls")[1]
    baseline = middle_y - cap_top / 2
    for text, font, color in parts:
        draw.text((x, baseline), text, font=font, fill=color, anchor="ls")
        x += draw.textlength(text, font=font)


def _clock(photo: Image.Image, point: Point, when: datetime) -> None:
    """Desenha os ponteiros na hora da visita, só se o relógio do fundo estiver à vista.
    Confere também o aro e a fachada, para não desenhar sobre um cabelo escuro."""
    background = Image.open(BACKGROUNDS_DIR / point.background).convert("RGB")
    scale_x, scale_y = photo.width / background.width, photo.height / background.height
    cx, cy, radius = point.clock
    cx, cy, radius = cx * scale_x, cy * scale_y, radius * min(scale_x, scale_y)
    check = radius * CLOCK_CHECK_RADIUS
    box = (math.floor(cx - check - 2), math.floor(cy - check - 2),
           math.ceil(cx + check + 2), math.ceil(cy + check + 2))
    width, height = box[2] - box[0], box[3] - box[1]
    cx, cy = cx - box[0], cy - box[1]

    # Um leve desfoque nas duas imagens tolera o deslocamento de um pixel que o
    # modelo às vezes introduz nas linhas do fundo.
    blur = ImageFilter.GaussianBlur(1)
    difference = ImageChops.difference(
        photo.crop(box).filter(blur), background.resize(photo.size).crop(box).filter(blur),
    )
    red, green, blue = difference.split()
    worst = ImageChops.lighter(ImageChops.lighter(red, green), blue)
    visible = worst.point(lambda value: 255 if value < CLOCK_TOLERANCE else 0)
    area = Image.new("L", (width, height), 0)
    ImageDraw.Draw(area).ellipse([cx - check, cy - check, cx + check, cy + check], fill=255)
    if ImageChops.multiply(visible, area).histogram()[255] < CLOCK_MIN_VISIBLE * area.histogram()[255]:
        return
    # Nos poucos pixels que ainda diferem, os ponteiros ficam por baixo.
    visible = visible.filter(ImageFilter.MinFilter(3))

    # Ponteiros desenhados com quatro vezes a resolução e reduzidos, para saírem suaves.
    k = 4
    hands = Image.new("L", (width * k, height * k), 0)
    draw = ImageDraw.Draw(hands)
    minutes = when.minute + when.second / 60
    hours = when.hour % 12 + minutes / 60
    for turn, length, thickness in ((hours / 12, 0.5, 0.15), (minutes / 60, 0.78, 0.1)):
        angle = 2 * math.pi * turn
        end = (cx + radius * length * math.sin(angle), cy - radius * length * math.cos(angle))
        draw.line([cx * k, cy * k, end[0] * k, end[1] * k], fill=255, width=round(radius * thickness * k))
    dot = radius * 0.1 * k
    draw.ellipse([cx * k - dot, cy * k - dot, cx * k + dot, cy * k + dot], fill=255)
    hands = hands.resize((width, height), Image.LANCZOS)

    photo.paste(CLOCK_HANDS, box, ImageChops.multiply(hands, visible))


def render(illustration: bytes, point: Point, when: datetime | None = None, language: str = "pt") -> bytes:
    """Emoldura a ilustração gerada; devolve o souvenir em bytes PNG, com a legenda no idioma da visita."""
    when = when or datetime.now(TIMEZONE)
    if language not in LANGUAGES:
        language = "pt"
    caption_fonts = SERIF_LIGHT
    if language == "zh":
        if _font_path(CJK):
            caption_fonts = CJK
        else:  # melhor uma legenda em inglês que uma fileira de quadradinhos
            logger.warning("no CJK font found in %s (looked for %s) -- captioning in English", FONT_DIRS, CJK)
            language = "en"
    photo = Image.open(io.BytesIO(illustration)).convert("RGB")
    if point.clock:
        _clock(photo, point, when)

    # A faixa de baixo é medida a partir do texto, para a legenda não ser cortada com
    # nenhuma fonte ou resolução.
    photo_width, photo_height = photo.size
    margin = int(photo_width * 0.05)

    greeting_font = _load_font(SERIF_ITALIC, int(photo_width * 0.048))
    city_font = _load_font(SERIF, int(photo_width * 0.095))
    city = CITY.upper()
    caption = f"{point.name_in(language)}  ·  {_date(when, language)}"
    measure = ImageDraw.Draw(Image.new("RGB", (1, 1)))

    # Se a legenda passar da largura da ilustração, ela encolhe até caber, com o
    # espaçamento na mesma proporção.
    caption_size = int(photo_width * 0.042)
    caption_font = _load_font(caption_fonts, caption_size)
    caption_spacing = photo_width * 0.004
    while (caption_size > 12
           and _spaced_width(measure, caption, caption_font, caption_spacing) > photo_width):
        caption_size -= 1
        caption_font = _load_font(caption_fonts, caption_size)
        caption_spacing = photo_width * 0.004 * caption_size / int(photo_width * 0.042)

    greeting_height = measure.textbbox((0, 0), GREETING, font=greeting_font)[3]
    city_height = measure.textbbox((0, 0), city, font=city_font)[3]
    caption_height = measure.textbbox((0, 0), caption, font=caption_font)[3]

    emblem_gap = int(photo_width * 0.055)  # ilustração -> emblema
    greeting_gap = int(photo_width * 0.035)  # emblema -> saudação
    city_gap = int(photo_width * 0.006)  # saudação -> cidade
    caption_gap = int(photo_width * 0.030)  # cidade -> legenda
    band = (emblem_gap + greeting_gap + greeting_height + city_gap + city_height
            + caption_gap + caption_height + margin)

    card = Image.new("RGB", (photo_width + margin * 2, photo_height + margin + band), PAPER)
    card.paste(photo, (margin, margin))
    draw = ImageDraw.Draw(card)

    # Um fio em volta da ilustração, na cor da tinta, dá a borda do cartaz.
    draw.rectangle(
        [margin - 2, margin - 2, margin + photo_width + 1, margin + photo_height + 1],
        outline=INK,
        width=2,
    )

    center = card.width / 2
    emblem_y = margin + photo_height + emblem_gap
    _emblem(draw, center, emblem_y, photo_width, point.key)

    # A saudação, em itálico e na cor do emblema, lê-se junto com a cidade logo
    # abaixo: "Grüße aus BLUMENAU".
    greeting_y = emblem_y + greeting_gap
    _spaced_text(draw, center, greeting_y, GREETING, greeting_font, BRICK, spacing=photo_width * 0.002)

    city_y = greeting_y + greeting_height + city_gap
    _spaced_text(draw, center, city_y, city, city_font, INK, spacing=photo_width * 0.014)
    _spaced_text(
        draw, center, city_y + city_height + caption_gap, caption, caption_font, INK_SOFT,
        spacing=caption_spacing,
    )

    # A marca fica na margem de baixo, sob a legenda e longe dela, discreta como
    # a assinatura de um cartão-postal impresso.
    if BRAND:
        _brand(draw, card.width - margin, card.height - margin / 2, int(photo_width * 0.024))

    output = io.BytesIO()
    card.save(output, format="PNG")
    return output.getvalue()
