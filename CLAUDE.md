@AGENTS.md

## Verificación local por defecto

Antes de marcar un PR como listo (y antes de dar por terminado un cambio de código), ejecutar en local:

```bash
npm run lint
npm run typecheck   # genera antes los tipos de rutas de Next (`next typegen`)
npm run test
```

CI repite estas comprobaciones y además corre e2e, integración y Lighthouse; no sustituye la corrida local. Informar el resultado
real; si algo falla, decirlo con la salida.
