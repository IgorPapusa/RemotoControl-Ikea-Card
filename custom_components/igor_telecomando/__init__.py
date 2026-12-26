"""Card Telecomandi: serve il file JS della card, senza risorse da aggiungere a mano."""
from __future__ import annotations

import json
from pathlib import Path

import voluptuous as vol
from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant
import homeassistant.helpers.config_validation as cv

DOMAIN = "igor_telecomando"
CARD_FILE = "igor-telecomando-card.js"

CONFIG_SCHEMA = vol.Schema(
    {DOMAIN: vol.Any(None, cv.match_all)},
    extra=vol.ALLOW_EXTRA,
)


def _read_version() -> str:
    manifest = Path(__file__).parent / "manifest.json"
    return str(json.loads(manifest.read_text(encoding="utf-8")).get("version", "0"))


async def async_setup(hass: HomeAssistant, config: dict) -> bool:
    version = await hass.async_add_executor_job(_read_version)
    card = Path(__file__).parent / CARD_FILE

    await hass.http.async_register_static_paths(
        [StaticPathConfig(f"/{DOMAIN}/{CARD_FILE}", str(card), False)]
    )
    add_extra_js_url(hass, f"/{DOMAIN}/{CARD_FILE}?v={version}")
    return True
