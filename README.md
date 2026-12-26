# IKEA Remote Control

Card Lovelace per scegliere cosa fa ogni tasto dei telecomandi IKEA (1, 2 e 3 tocchi, tenuto premuto).

## Installazione

1. In HACS vai su **Integrazioni → menu (tre puntini) → Repository personalizzati** e aggiungi `https://github.com/IgorPapusa/RemotoControl-Ikea-Card` come tipo **Integrazione**.
2. Installa **IKEA Remote Control** e riavvia Home Assistant.
3. In `configuration.yaml` aggiungi (una volta sola):

```yaml
homeassistant:
  packages: !include_dir_named packages
```

4. Riavvia Home Assistant.
5. Vai su **Impostazioni → Dispositivi e servizi → Aggiungi integrazione → IKEA Remote Control**.
   - **Nome in Zigbee2MQTT**: il nome del telecomando come appare in Zigbee2MQTT (per esempio `T. Ikea 1`).
   - **Tipo di telecomando**: IKEA 1 (slot `tlc_`) oppure IKEA 2 (slot `tlc2_`).
6. L'integrazione crea helper e automazioni per quel telecomando. Riavvia Home Assistant quando lo chiede.
7. Aggiungi la card alla dashboard:

```yaml
type: custom:ikea-remote-control-card
title: Telecomandi
layout: grid
```

Per un secondo telecomando ripeti il punto 5 scegliendo l'altro tipo.

## Cosa crea

Per ogni telecomando: 20 helper `input_text` (5 tasti × 1, 2, 3 tocchi e tenuto premuto), 5 automazioni (una per tasto) e, se non esiste già, lo script `telecomando_esegui_slot`. Tutto va in `packages/ikea_remote_control_<tipo>.yaml`.
