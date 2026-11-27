// El estudio (npm run estudio) y `npx remotion still` usan la carpeta de la empresa activa (panel/empresa.ts)
import {Config} from '@remotion/cli/config';
import {conAliasDatos, datosDe, empresaActiva} from './panel/empresa';

const datos = datosDe(empresaActiva());
Config.setPublicDir(datos);
Config.overrideWebpackConfig(conAliasDatos(datos));
