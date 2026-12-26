"""IKEA Remote Control: card Lovelace e installazione guidata di helper e automazioni."""
from __future__ import annotations

import json
import logging
from pathlib import Path

from homeassistant.components import persistent_notification
from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
import homeassistant.helpers.config_validation as cv

from .const import CARD_FILE, CARD_URL, CONF_PREFIX, CONF_REMOTE_NAME, DOMAIN, SCRIPT_ID
from .packages import remove_package, write_package

_LOGGER = logging.getLogger(__name__)

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


def _versione(directory: Path) -> str:
    with (directory / "manifest.json").open(encoding="utf-8") as f:
        return str(json.load(f).get("version", "0"))


async def async_setup(hass: HomeAssistant, config: dict) -> bool:
    """Serve la card dall'integrazione (una sola volta, anche senza configurazioni)."""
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


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Crea helper e automazioni per il telecomando configurato."""
    name = entry.data[CONF_REMOTE_NAME]
    prefix = entry.data[CONF_PREFIX]
    # Lo script serve a tutti i telecomandi: lo scrive solo se non esiste già.
    include_script = hass.states.get(f"script.{SCRIPT_ID}") is None
    config_dir = hass.config.config_dir
    await hass.async_add_executor_job(write_package, config_dir, name, prefix, include_script)

    persistent_notification.async_create(
        hass,
        f"Il telecomando {name} è pronto. Riavvia Home Assistant per attivare helper e automazioni. "
        "Assicurati che in configuration.yaml ci sia: homeassistant: packages: !include_dir_named packages",
        title="IKEA Remote Control",
        notification_id=f"{DOMAIN}_{prefix}",
    )
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Nessun componente da scaricare: helper e automazioni restano fino alla rimozione."""
    return True


async def async_remove_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Rimuove il file package quando l'integrazione viene eliminata."""
    prefix = entry.data[CONF_PREFIX]
    await hass.async_add_executor_job(remove_package, hass.config.config_dir, prefix)
