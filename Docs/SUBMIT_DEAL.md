# Submit Deal — estrategia de salida y comps

## Costos por estrategia de salida (paso 3)

Cálculo en `app/lib/exitStrategy.ts` (supuestos en `ASSUMPTIONS`), tomado de la calculadora de Owner. Prueba: `node --test app/lib/exitStrategy.test.mjs`.

| Estrategia | Cálculo |
|---|---|
| Vender después de rehab | ARV − compra − remodelación − 6% de comisión. A diferencia de Owner, resta la compra. No incluye intereses ni cierre. |
| Rentar y mantener | Renta − impuestos − seguro − $150 de administración − $100 de mantenimiento; anual = ×12. |
| Financiamiento de dueño | Venta al ARV, $10,000 de enganche, 12% a 30 años. Pago del comprador = capital e interés + impuestos + seguro + $39 de servicio. Rendimiento total = enganche + capital e interés × 360. |
| Refinanciar (BRRRR) | Pendiente: sin fórmula definida. |

Impuestos 2% y seguro 0.5% del ARV al año. La renta se autollena con `estimatedRent` de `property-lookup` y se puede editar. La estrategia elegida y la renta no se guardan en el back.

## Comps de venta (pendiente la vista)

Contrato de la API: [API_REFERENCE.md](API_REFERENCE.md), `property-comps`.

1. Pedirlos con `address` completa (`calle, ciudad, ST zip`) y `squareFootage` si se conoce. Falta la constante en `app/lib/endpoints.ts`.
2. `data` es un arreglo; `[]` es el estado vacío (agregar a mano).
3. En `SubmitDealView.tsx`, agregar al `payload` de `handlePostDeal` el campo `saleComps` (mismo nivel que `property`) con los seleccionados; los agregados a mano llevan `manual: true`. `clean()` ya conserva los arreglos.
4. Son listados, no ventas confirmadas: mostrar `status` (`Inactive` = retirado).
