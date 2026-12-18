import {defineConfig} from '@playwright/test';
export default defineConfig({
  testDir:'./tests/browser',workers:1,timeout:90000,
  use:{channel:'chrome',baseURL:'http://127.0.0.1:4351',viewport:{width:1440,height:900}},
  webServer:{command:'npm run preview -- --host 127.0.0.1 --port 4351 --ignore-lock',url:'http://127.0.0.1:4351/b/',env:{ASTRO_TELEMETRY_DISABLED:'1'}},
});
