import { Config } from '@stencil/core';

export const config: Config = {
  namespace: 'cypress-example',
  srcDir: 'src',
  outputTargets: [
    {
      type: 'dist',
      dir: 'dist/library',
      esmLoaderPath: '../../loader',
    },
    {
      type: 'dist-custom-elements',
      dir: 'dist/components',
      customElementsExportBehavior: 'auto-define-custom-elements',
      externalRuntime: false,
    },
  ],
};
