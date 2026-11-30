// Uso: npm run render -- 2026-11  → datos/meses/2026-11/salida/
// Lo mismo que "Generar el mes" en el paso 5 del panel (panel/exportar.ts): solo dibuja lo que cambió.
import fs from 'node:fs';
import path from 'node:path';
import {Calendario, clinicaDelMes} from '../src/lib/calendario';
import {DATOS, iniciarMotor} from '../panel/motor';
import {exportar} from '../panel/exportar';

async function main() {
  const mes = process.argv[2];
  if (!mes) {
    console.error('Falta el mes. Ejemplo: npm run render -- 2026-11');
    process.exit(1);
  }
  const cal: Calendario = JSON.parse(fs.readFileSync(path.join(DATOS, 'meses', mes, 'calendario.json'), 'utf8'));
  const clinica = clinicaDelMes(JSON.parse(fs.readFileSync(path.join(DATOS, 'clinica', 'clinica.json'), 'utf8')), cal);

  console.log('Preparando el motor…');
  const motor = await iniciarMotor();
  const r = await exportar(mes, cal, clinica, motor, (hechas, total) => process.stdout.write(`\r${hechas}/${total}`));
  await motor.cerrar();
  console.log(`\nListo: ${r.dibujadas} dibujadas, ${r.total - r.dibujadas} sin cambios, ${r.quitadas} viejas quitadas.`);
  console.log(`Abre datos/meses/${mes}/salida/resumen-${mes}.html para revisar todo el mes.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
