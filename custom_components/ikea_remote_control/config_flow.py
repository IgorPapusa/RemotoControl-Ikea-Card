"""Procedura guidata: nome del telecomando e tipo di slot."""
from __future__ import annotations

import voluptuous as vol
from homeassistant import config_entries

from .const import CONF_PREFIX, CONF_REMOTE_NAME, DOMAIN

PREFIXES = {
    "tlc_": "IKEA 1 (slot tlc_)",
    "tlc2_": "IKEA 2 (slot tlc2_)",
}


class IkeaRemoteControlConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    """Configura un telecomando IKEA."""

    VERSION = 1

    async def async_step_user(self, user_input=None):
        errors = {}
        if user_input is not None:
            name = user_input[CONF_REMOTE_NAME].strip()
            prefix = user_input[CONF_PREFIX]
            if not name:
                errors[CONF_REMOTE_NAME] = "name_required"
            else:
                await self.async_set_unique_id(prefix)
                self._abort_if_unique_id_configured()
                return self.async_create_entry(
                    title=name,
                    data={CONF_REMOTE_NAME: name, CONF_PREFIX: prefix},
                )

        schema = vol.Schema(
            {
                vol.Required(CONF_REMOTE_NAME, default="T. Ikea 1"): str,
                vol.Required(CONF_PREFIX, default="tlc_"): vol.In(PREFIXES),
            }
        )
        return self.async_show_form(step_id="user", data_schema=schema, errors=errors)
