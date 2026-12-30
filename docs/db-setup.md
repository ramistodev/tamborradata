# Base de datos de ejemplo

`pnpm db-setup` prepara un proyecto vacío de Supabase para que la web funcione en local con datos: estadísticas, rankings, series, buscador de participantes y Tamborradata Story.

---

## Puesta en marcha

1. Crea un proyecto en [Supabase](https://supabase.com). Tiene que estar vacío.
2. Rellena tu archivo de entorno con sus credenciales, como explica el [README](../README.md#variables-de-entorno).
3. Añade `DATABASE_URL`. La tienes en [el panel Connect de Supabase](https://supabase.com/dashboard/project/_?showConnect=true&method=session), que te pide elegir tu proyecto. Copia la de **Session pooler**, porque la conexión directa no funciona en redes sin IPv6. Sustituye `[YOUR-PASSWORD]` por la contraseña de la base de datos. Si tiene caracteres especiales, codifícalos para URL (`@` es `%40`).
4. Ejecuta el script y arranca la web.

```bash
pnpm db-setup
pnpm dev
```

La clave anónima solo permite leer, así que no sirve para crear tablas. Por eso hace falta `DATABASE_URL`. La web no la usa nunca y no debe estar en el entorno de producción.

El script necesita Node.js 20.12 o superior. Lee `.env.local` y `.env`, igual que Next.js.

---

## Qué hace

1. Comprueba que la base de datos no tenga ya tablas de Tamborradata. Si encuentra alguna, termina sin cambiar nada.
2. Crea el esquema de `db-setup/schema.sql`.
3. Carga los CSV de `db-setup/data/`.

Todo va en una sola transacción. Si algo falla, la base de datos se queda como estaba.

Para empezar de cero, usa otro proyecto vacío o borra antes las tablas a mano. El script no borra nada.

---

## Qué datos hay

| Datos                       | Origen                                  |
| --------------------------- | --------------------------------------- |
| Estadísticas de 2016 a 2026 | Reales, con los rankings recortados     |
| Periodo global 2016-2026    | Real, calculado solo con esas ediciones |
| Participantes               | 30 personas inventadas                  |

- **Global distinto al de la web pública.** El de [tamborradata.com](https://tamborradata.com) empieza en 2008, así que sus cifras no coinciden con estas.
- **Rankings recortados.** Quedan los 100 primeros puestos, o los 10 primeros de cada colegio, y los nombres que necesita Tamborradata Story. Los totales son los reales, aunque la paginación acabe antes.
- **Sin datos de 2021.** Ese año tampoco los tiene la web.
- **Enlaces de ejemplo.** Las fuentes de los participantes inventados apuntan a `example.com`.

El esquema solo tiene lo que lee la web. Las tablas, funciones y triggers del pipeline privado no están.

---

## Personas para probar el buscador

Busca el nombre completo y elige su colegio. Desde el resultado se abre Tamborradata Story. Sus nombres y apellidos existen en las estadísticas de su colegio, pero la combinación es inventada.

### Solo coincidencia exacta

El nombre completo está en todas sus ediciones.

| Nombre que hay que buscar | Colegio                   | Ediciones                          |
| ------------------------- | ------------------------- | ---------------------------------- |
| Uxue Alústiza Odriozola   | Santo Tomas Lizeoa        | 2016, 2017, 2018, 2019, 2020, 2022 |
| Naroa Zubillaga Muñoz     | Santo Tomas Lizeoa        | 2016, 2017, 2018                   |
| Inés Álvarez García       | Aldapeta Maria Ikastetxea | 2017, 2018, 2019, 2020, 2022, 2023 |
| Nicolás Vega Uranga       | Aldapeta Maria Ikastetxea | 2017, 2018                         |
| Lucía Macías Rodrigo      | Sagrado Corazon Mundaiz   | 2018, 2019, 2020, 2022, 2023       |
| Beñat Hernández Rodríguez | Zurriola Ikastola         | 2016, 2017, 2018, 2019, 2020       |
| Malen Martínez Arocena    | Zurriola Ikastola         | 2022, 2023, 2024                   |
| Enara Etxebeste González  | Ikasbide Ikastola         | 2022, 2023, 2024, 2025, 2026       |
| Sua González Fernández    | Ikasbide Ikastola         | 2023, 2024, 2025                   |
| Clara Martín Ruiz         | Mary Ward                 | 2017, 2018, 2019, 2020, 2022       |

### Coincidencia exacta y no exacta

En unas ediciones está el nombre completo y en otras falta el segundo apellido. Juan Prieto Alonso es distinto, porque en dos ediciones aparece como Juan Pablo.

| Nombre que hay que buscar     | Colegio                   | Ediciones                          |
| ----------------------------- | ------------------------- | ---------------------------------- |
| Telmo Peña Gómez              | Santo Tomas Lizeoa        | 2023, 2024, 2025, 2026             |
| Julia Atorrasagasti Rodríguez | Aldapeta Maria Ikastetxea | 2022, 2023, 2024, 2025, 2026       |
| Hugo Unzueta Pérez            | Aldapeta Maria Ikastetxea | 2017, 2018, 2019, 2020             |
| Erik Delgado Pérez            | Sagrado Corazon Mundaiz   | 2017, 2018, 2019, 2020, 2022, 2023 |
| Nahia Puente Mendiola         | Sagrado Corazon Mundaiz   | 2023, 2024, 2025, 2026             |
| Aimar Ortiz Pérez             | Zurriola Ikastola         | 2018, 2019, 2020, 2022, 2023       |
| Itsaso Oyarzabal Aizpurua     | Zurriola Ikastola         | 2016, 2017, 2018, 2019             |
| Udane Murillo Domínguez       | Ikasbide Ikastola         | 2018, 2019, 2020, 2022, 2023, 2024 |
| Daniela Urrutia Díaz          | Mary Ward                 | 2020, 2022, 2023, 2024, 2025, 2026 |
| Juan Prieto Alonso            | Mary Ward                 | 2020, 2022, 2023, 2024             |

### Solo coincidencia no exacta

El segundo apellido falta en todas sus ediciones.

| Nombre que hay que buscar   | Colegio                   | Ediciones                    |
| --------------------------- | ------------------------- | ---------------------------- |
| Ibai Etxeberria López       | Santo Tomas Lizeoa        | 2016, 2017, 2018, 2019, 2020 |
| Galder Suarez González      | Santo Tomas Lizeoa        | 2020, 2022, 2023             |
| Carlota Iriarte Zubizarreta | Aldapeta Maria Ikastetxea | 2020, 2022, 2023, 2024       |
| Jon Gaztelu Hernández       | Sagrado Corazon Mundaiz   | 2018, 2019                   |
| Oskitz Niño Fernández       | Sagrado Corazon Mundaiz   | 2019, 2020, 2022             |
| Izaro Manzano García        | Zurriola Ikastola         | 2017, 2018, 2019, 2020       |
| Oier Hermoso Fernández      | Ikasbide Ikastola         | 2017, 2018, 2019, 2020       |
| Laia Dorronsoro Pérez       | Ikasbide Ikastola         | 2022, 2023, 2024, 2025       |
| Nora San Sebastián Pérez    | Mary Ward                 | 2016, 2017, 2018             |
| Sara Zapirain Caballero     | Mary Ward                 | 2022, 2023, 2024, 2025       |

---

## Regenerar los CSV

Solo lo puede hacer quien tenga acceso al pipeline privado. El export lee de la base de datos de origen con la clave anónima y no escribe en ella. El periodo global lo calcula en memoria con las calculadoras del pipeline.

| Variable            | Uso                                  |
| ------------------- | ------------------------------------ |
| `SUPABASE_URL`      | Proyecto de origen                   |
| `SUPABASE_ANON_KEY` | Clave anónima del proyecto de origen |
| `PIPELINE_PATH`     | Carpeta del repositorio del pipeline |

```bash
# Comprueba que el cálculo en memoria da lo mismo que el global publicado
pnpm exec tsx db-setup/export/check.ts

# Vuelve a escribir los CSV
pnpm exec tsx db-setup/export/index.ts
```

Las personas inventadas están en `db-setup/export/sampleParticipants.ts`. El export falla si alguna comparte nombre y primer apellido con alguien real.

Si la web empieza a leer una tabla o una columna nueva, hay que añadirla a `db-setup/schema.sql` y al export.
