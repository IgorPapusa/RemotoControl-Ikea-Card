# IKEA Remote Control

Card Lovelace per scegliere cosa fa ogni tasto dei telecomandi IKEA (1, 2 e 3 tocchi, tenuto premuto), con il telecomando 4 tasti Tuya.

## Installazione

1. In HACS vai su **Integrazioni → menu (tre puntini) → Repository personalizzati** e aggiungi `https://github.com/IgorPapusa/RemotoControl-Ikea-Card` come tipo **Integrazione**.
2. Installa **Card Telecomandi IKEA** e riavvia Home Assistant.
3. In `configuration.yaml` aggiungi:

```yaml
ikea_remote_control:
```

4. Riavvia di nuovo Home Assistant e svuota la cache del browser (Ctrl+Shift+R).
5. Aggiungi la card alla dashboard:

```yaml
type: custom:ikea-remote-control-card
title: Telecomandi
layout: grid
```

## Requisiti

Gli slot dei telecomandi sono helper `input_text` (`tlc_*` per l'IKEA 1, `tlc2_*` per l'IKEA 2, `tlc4_*` per il 4 tasti) e lo script `script.telecomando_esegui_slot`, che vanno creati in Home Assistant.
