import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('acessibilidade WCAG nas quatro telas e no diálogo',async({page},testInfo)=>{
  await page.goto('/projeto-teste/');
  const audit=async()=>expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()).violations).toEqual([]);
  await audit();
  if(testInfo.project.name==='chromium-desktop') await page.screenshot({path:testInfo.outputPath('inicio-desktop.png'),fullPage:true});
  await page.getByLabel('Data de nascimento',{exact:true}).fill('13/05/1999');
  await page.getByRole('button',{name:'Gerar minha cruz'}).click();await audit();
  if(testInfo.project.name==='chromium-desktop') await page.screenshot({path:testInfo.outputPath('cruz-desktop.png'),fullPage:true});
  await page.locator('[data-point="centro"]').click();await audit();
  await page.getByRole('button',{name:'Voltar à cruz',exact:true}).click();
  await page.getByRole('button',{name:'Minha leitura',exact:true}).click();await audit();
  await page.getByRole('button',{name:'Instalar app'}).click();await audit();
});
