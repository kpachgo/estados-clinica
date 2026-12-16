// El estudio (npm run estudio) y `npx remotion still` usan la carpeta de la empresa activa (panel/empresa.ts)
import {Config} from '@remotion/cli/config';
import {calidadVideo} from './panel/calidad-video';
import {conAliasDatos, datosDe, empresaActiva} from './panel/empresa';

const empresa = empresaActiva();
const datos = datosDe(empresa);
Config.setPublicDir(datos);
Config.setVideoImageFormat(calidadVideo.imageFormat);
Config.setColorSpace(calidadVideo.colorSpace);
Config.setCrf(calidadVideo.crf);
Config.overrideWebpackConfig((config) => ({
  ...conAliasDatos(datos)(config),
  plugins: [...(config.plugins ?? []), {
    apply(compiler) {
      new compiler.webpack.DefinePlugin({
        __EMPRESA_ESTUDIO__: JSON.stringify(empresa),
        __PUERTO_PANEL__: JSON.stringify(process.env.REMOTION_PUERTO_PANEL || '3000'),
      }).apply(compiler);
    },
  }],
}));
