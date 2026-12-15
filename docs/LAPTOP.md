# Trabajar en otra computadora (laptop)

GitHub es el puente: lo que haces en una compu lo subes, y en la otra lo bajas.
Se sube el código, las empresas (logo, fuentes, biblioteca con fotos), los calendarios de cada mes, las narraciones y la biblioteca de música y efectos de ElevenLabs
(`musica/el-*.mp3`: costaron créditos, así no se vuelven a pagar).
**No** se suben las imágenes y videos generados (`salida/`), la música local (el panel la vuelve a crear), las portadas,
la papelera, ningún `.mp4` ni las llaves.

## Primera vez en la laptop
1. Instalar **Node.js** (LTS) y **Git**. Edge ya viene en Windows.
2. Bajar el proyecto:
   ```
   git clone https://github.com/kpachgo/estados-clinica.git
   cd estados-clinica
   npm install
   ```
3. Copiar a mano desde la PC (no están en GitHub):
   - `elevenlabs.local.json` (la llave de ElevenLabs), en la carpeta del proyecto.
   - Los videos de la biblioteca: `empresas/<empresa>/biblioteca/clips/*.mp4` (pedírselos a German), a la misma carpeta.
   - Si se usa la conexión con Meta: `empresas/<empresa>/meta.local.json`.
4. Para "✨ Llenar el mes" hace falta Claude Code instalado (`claude`) con la sesión iniciada.
5. `npm run dev` y elegir la empresa en el panel.

## Cada vez que trabajes
Antes de empezar, bajar lo último:
```
git pull
```
Al terminar (generar el mes, cambiar la biblioteca, etc.), subirlo:
```
git add -A
git commit -m "Diciembre de OrthoPlace"
git push
```
Las imágenes y videos del mes se vuelven a generar en la otra compu con "Generar el mes" (⑤) o
`npm run render -- AAAA-MM`.

## Para no pelearse
- No trabajar el mismo mes en las dos compus sin subir y bajar entre medio: `git pull` al empezar, `git push` al terminar.
- Si `git pull` dice que hay un conflicto, no borrar nada: pedirle ayuda a Claude en esa compu.
- Una foto nueva de la biblioteca se sube sola con `git add -A`; un `.mp4` nuevo de la biblioteca hay que copiarlo a mano.
