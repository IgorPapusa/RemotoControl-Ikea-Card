"""Card Telecomandi: serve la card dall'integrazione, nessuna risorsa da gestire a mano."""
from __future__ import annotations

import json
import logging
from pathlib import Path

from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant

_LOGGER = logging.getLogger(__name__)

DOMAIN = "ikea_remote_control"
CARD_URL = "/ikea_remote_control_card"
CARD_FILE = "ikea-remote-control-card.js"


def _versione(directory: Path) -> str:
    with (directory / "manifest.json").open(encoding="utf-8") as f:
        return str(json.load(f).get("version", "0"))


async def async_setup(hass: HomeAssistant, config: dict) -> bool:
    directory = Path(__file__).parent
    card = directory / "www" / CARD_FILE
    if not card.exists():
        _LOGGER.warning("Card %s non trovata, la card non sarà caricata", card)
        return True

    versione = await hass.async_add_executor_job(_versione, directory)
    await hass.http.async_register_static_paths(
        [StaticPathConfig(f"{CARD_URL}/{CARD_FILE}", str(card), False)]
    )
    add_extra_js_url(hass, f"{CARD_URL}/{CARD_FILE}?v={versione}")
    return True
