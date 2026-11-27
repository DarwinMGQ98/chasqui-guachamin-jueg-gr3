# CHASQUI: Mensajero del Qhapaq Ñan

Runner educativo 2D hecho con **Phaser 3**. Eres un chasqui que lleva un quipu desde Tumipamba hasta Quitu, y **respondes preguntas sobre Ecuador con la altura de tu salto**.

- ▶ **Jugar:** https://2026b-sof-jueg-gr3.github.io/guachamin-darwin-jueg-gr3/juego/
- 🌐 **Landing:** https://2026b-sof-jueg-gr3.github.io/guachamin-darwin-jueg-gr3/
- 🎮 **itch.io:** https://darwin-guachamin.itch.io/chasqui-mensajero-del-qhapaq-nan
- 📄 **GDD:** [GDD.md](GDD.md)

## Controles
| Acción | Teclado | Móvil |
|---|---|---|
| Saltar / doble salto | `Espacio` `↑` `W` | Toque (x2) |
| Caída rápida | `↓` `S` | — |
| Pausa | `P` `Esc` | — |
| Música | `M` | — |

## Ejecutar en local
```bash
python3 -m http.server 8000
# abre http://localhost:8000
```

## CI/CD
`.github/workflows/itch.yml` publica `/juego` en itch.io con **butler** en cada push a `main`. Configura el secreto `BUTLER_CREDENTIALS` con tu API key de itch.io.

```yaml
- uses: josephbmanley/butler-publish-itchio-action@master
  env:
    BUTLER_CREDENTIALS: ${{ secrets.BUTLER_CREDENTIALS }}
    CHANNEL: html5
    ITCH_GAME: chasqui-mensajero-del-qhapaq-nan
    ITCH_USER: darwin-guachamin
    PACKAGE: juego
```

---
Darwin Mario Guachamín Quingaluisa · ISWD823 · 2026B GR3 · EPN
