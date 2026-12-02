import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
 testDir:'./tests/e2e', fullyParallel:true, retries:process.env.CI?1:0,
 workers:process.env.CI?2:undefined, reporter:'list',
 use:{baseURL:'http://127.0.0.1:4173',trace:'retain-on-failure'},
 projects:[
  {name:'chromium-mobile',use:{...devices['Pixel 7'],browserName:'chromium'}},
  {name:'chromium-desktop',use:{...devices['Desktop Chrome']}}
 ],
 webServer:{command:'node scripts/serve-production.mjs',url:'http://127.0.0.1:4173',reuseExistingServer:!process.env.CI}
});
