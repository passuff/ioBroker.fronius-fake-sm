import react from '@vitejs/plugin-react';
import commonjs from 'vite-plugin-commonjs';
import { federation } from '@module-federation/vite';
import { moduleFederationShared } from '@iobroker/gui-components/modulefederation.admin.config';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

export default defineConfig({
    plugins: [
        federation({
            manifest: true,
            name: 'FroniusFakeSmSet',
            filename: 'customComponents.js',
            exposes: {
                './Components': './src/Components.tsx',
            },
            remotes: {},
            // Slow cold builds (CI) otherwise fail with an incomplete shared map on vite 8.
            moduleParseIdleTimeout: 120,
            shared: moduleFederationShared(JSON.parse(readFileSync('./package.json').toString())),
        }),
        react(),
        commonjs(),
    ],
    base: './',
    build: {
        target: 'chrome89',
        outDir: './build',
    },
});
