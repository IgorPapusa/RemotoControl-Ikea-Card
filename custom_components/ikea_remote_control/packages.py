"""Genera il file package con helper, automazioni e (se manca) lo script del telecomando."""
from __future__ import annotations

from pathlib import Path

import yaml

from .const import SCRIPT_ID

# Pulsanti IKEA: nome nello slot, payload MQTT di click e di tenuto premuto.
IKEA_BUTTONS = {
    "centrale": {"click": "toggle", "hold": "toggle_hold"},
    "su": {"click": "brightness_up_click", "hold": "brightness_up_hold"},
    "giu": {"click": "brightness_down_click", "hold": "brightness_down_hold"},
    "sinistra": {"click": "arrow_left_click", "hold": "arrow_left_hold"},
    "destra": {"click": "arrow_right_click", "hold": "arrow_right_hold"},
}
PRESSES = ("1", "2", "3", "hold")

SCRIPT_YAML = """
telecomando_esegui_slot:
  alias: "Telecomando: esegui slot"
  description: "Legge il contenuto di uno slot (input_text) nel formato azione|entità,entità e lo esegue."
  fields:
    slot:
      description: "entity_id dell'input_text dello slot"
      example: input_text.tlc_centrale_1
      name: Slot
      required: true
      selector:
        text: {}
  icon: mdi:remote
  max: 10
  mode: parallel
  sequence:
    - variables:
        raw: "{{ states(slot) }}"
    - variables:
        azione: "{{ raw.split('|')[0] if '|' in raw else '' }}"
        ents: "{{ (raw.split('|')[1] if '|' in raw else '').split(',') | map('trim') | select('ne', '') | list }}"
    - choose:
        - conditions:
            - condition: template
              value_template: "{{ ents | count > 0 and azione == 'toggle' }}"
          sequence:
            - action: homeassistant.toggle
              target:
                entity_id: "{{ ents }}"
        - conditions:
            - condition: template
              value_template: "{{ ents | count > 0 and azione == 'on' }}"
          sequence:
            - action: homeassistant.turn_on
              target:
                entity_id: "{{ ents }}"
        - conditions:
            - condition: template
              value_template: "{{ ents | count > 0 and azione == 'off' }}"
          sequence:
            - action: homeassistant.turn_off
              target:
                entity_id: "{{ ents }}"
        - conditions:
            - condition: template
              value_template: "{{ ents | count > 0 and azione == 'cycle' }}"
          sequence:
            - choose:
                - conditions:
                    - condition: template
                      value_template: "{{ ents | select('is_state', 'on') | list | count == 0 }}"
                  sequence:
                    - action: homeassistant.turn_on
                      target:
                        entity_id: "{{ ents[0] }}"
                - conditions:
                    - condition: template
                      value_template: "{{ is_state(ents[0], 'on') and (ents | reject('is_state', 'on') | list | count) > 0 }}"
                  sequence:
                    - action: homeassistant.turn_on
                      target:
                        entity_id: "{{ ents | reject('is_state', 'on') | first }}"
                - conditions:
                    - condition: template
                      value_template: "{{ is_state(ents[0], 'on') }}"
                  sequence:
                    - action: homeassistant.turn_off
                      target:
                        entity_id: "{{ ents[0] }}"
              default:
                - action: homeassistant.turn_off
                  target:
                    entity_id: "{{ ents | select('is_state', 'on') | first }}"
        - conditions:
            - condition: template
              value_template: "{{ ents | count > 1 and azione == 'ifoff' }}"
          sequence:
            - choose:
                - conditions:
                    - condition: template
                      value_template: "{{ not is_state(ents[0], 'on') }}"
                  sequence:
                    - action: homeassistant.turn_on
                      target:
                        entity_id: "{{ ents[0] }}"
              default:
                - action: homeassistant.toggle
                  target:
                    entity_id: "{{ ents[1:] }}"
"""


def _slot(prefix: str, btn: str, press: str) -> str:
    return f"{prefix}{btn}_{press}"


def _helpers(prefix: str) -> dict:
    tag = prefix.rstrip("_").upper()
    out = {}
    for btn in IKEA_BUTTONS:
        for press in PRESSES:
            key = _slot(prefix, btn, press)
            out[key] = {"name": f"{tag} {btn} {press}", "max": 255}
    return out


def _run(prefix: str, btn: str, press: str) -> dict:
    return {
        "action": "script.telecomando_esegui_slot",
        "data": {"slot": f"input_text.{_slot(prefix, btn, press)}"},
    }


def _cond_tmpl(template: str) -> dict:
    return {"condition": "template", "value_template": template}


def _automation(remote: str, prefix: str, btn: str, spec: dict) -> dict:
    topic = f"zigbee2mqtt/{remote}/action"
    click, hold = spec["click"], spec["hold"]
    wait = [
        {"payload": click, "topic": topic, "trigger": "mqtt"},
        {"payload": hold, "topic": topic, "trigger": "mqtt"},
    ]
    is_hold = _cond_tmpl("{{ wait.trigger is none }}")
    is_hold_tap = _cond_tmpl("{{ wait.trigger.payload == '" + hold + "' }}")
    return {
        "id": f"{prefix}{btn}_{remote}".replace(" ", "_").lower(),
        "alias": f"{remote}: tasto {btn}",
        "description": f"Tasto {btn} di {remote}: 1/2/3 tocchi e tenuto premuto, azioni scelte dalla card.",
        "triggers": [
            {"id": "click", "trigger": "mqtt", "payload": click, "topic": topic},
            {"id": "hold", "trigger": "mqtt", "payload": hold, "topic": topic},
        ],
        "conditions": [],
        "actions": [
            {
                "choose": [
                    {
                        "conditions": [{"condition": "trigger", "id": "hold"}],
                        "sequence": [_run(prefix, btn, "hold")],
                    },
                    {
                        "conditions": [{"condition": "trigger", "id": "click"}],
                        "sequence": [
                            {"continue_on_timeout": True, "timeout": {"milliseconds": 500}, "wait_for_trigger": wait},
                            {
                                "choose": [
                                    {"conditions": [is_hold], "sequence": [_run(prefix, btn, "1")]},
                                    {"conditions": [is_hold_tap], "sequence": [_run(prefix, btn, "hold")]},
                                ],
                                "default": [
                                    {"continue_on_timeout": True, "timeout": {"milliseconds": 500}, "wait_for_trigger": wait},
                                    {
                                        "choose": [
                                            {"conditions": [is_hold], "sequence": [_run(prefix, btn, "2")]},
                                            {"conditions": [is_hold_tap], "sequence": [_run(prefix, btn, "hold")]},
                                        ],
                                        "default": [_run(prefix, btn, "3")],
                                    },
                                ],
                            },
                        ],
                    },
                ]
            }
        ],
        "mode": "single",
        "max_exceeded": "silent",
    }


def package_path(config_dir: str, prefix: str) -> Path:
    return Path(config_dir) / "packages" / f"ikea_remote_control_{prefix.rstrip('_')}.yaml"


def build_package(remote: str, prefix: str, include_script: bool) -> dict:
    pkg = {
        "input_text": _helpers(prefix),
        "automation": [_automation(remote, prefix, b, s) for b, s in IKEA_BUTTONS.items()],
    }
    if include_script:
        pkg["script"] = yaml.safe_load(SCRIPT_YAML)
    return pkg


def write_package(config_dir: str, remote: str, prefix: str, include_script: bool) -> Path:
    path = package_path(config_dir, prefix)
    path.parent.mkdir(parents=True, exist_ok=True)
    data = build_package(remote, prefix, include_script)
    header = f"# Generato da IKEA Remote Control per {remote}. Non modificare: rigenerato alla configurazione.\n"
    path.write_text(header + yaml.safe_dump(data, allow_unicode=True, sort_keys=False), encoding="utf-8")
    return path


def remove_package(config_dir: str, prefix: str) -> None:
    path = package_path(config_dir, prefix)
    if path.exists():
        path.unlink()
