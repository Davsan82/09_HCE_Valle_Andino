# Esquema JSON oficial de HL7 FHIR R4

`fhir-r4.schema.json` se extrajo sin cambios de https://hl7.org/fhir/R4/fhir.schema.json.zip, enlazado en https://hl7.org/fhir/R4/downloads.html (FHIR 4.0.1).

La aceptación compila las definiciones Patient, Encounter, Observation y Communication con AJV y JSON Schema draft-06. Comprueba estructura e identificadores de demostración; no implica conformidad de un servidor FHIR ni validación completa de perfiles o terminologías.

Compatibilidad con AJV 8: al cargarlo en memoria se renombra únicamente el identificador raíz heredado `id` a `$id`. Las definiciones y restricciones permanecen intactas y el archivo original no se modifica.

SHA-256 del archivo original: `2230406893b4cf002a4ee1e5e2bbeca22ac5d2d4931b3e9ef7b9594bbc376a01`.
