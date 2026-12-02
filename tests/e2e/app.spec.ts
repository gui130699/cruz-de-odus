import { test, expect } from '@playwright/test';
import sharp from 'sharp';

const project='/projeto-teste/';
const generate=async (page:import('@playwright/test').Page,date='13/05/1999')=>{
  await page.getByLabel('Data de nascimento',{exact:true}).fill(date);
  await page.getByRole('button',{name:'Gerar minha cruz'}).click();
  await expect(page.getByRole('heading',{name:'Sua cruz de Odus'})).toBeVisible();
};
const ready=async(page:import('@playwright/test').Page)=>{
  await page.evaluate(async()=>{
    await navigator.serviceWorker.ready;
    if(!navigator.serviceWorker.controller) await new Promise<void>(resolve=>navigator.serviceWorker.addEventListener('controllerchange',()=>resolve(),{once:true}));
  });
};
test.beforeEach(async({page})=>{await page.goto(project);});

test('validação e calendário brasileiro',async({page})=>{
  const input=page.getByLabel('Data de nascimento',{exact:true});
  await expect(input).toHaveValue('');
  await page.getByRole('button',{name:'Gerar minha cruz'}).click();
  await expect(page.getByRole('alert')).toContainText('Informe');
  await input.fill('31/04/2020');await page.getByRole('button',{name:'Gerar minha cruz'}).click();
  await expect(page.getByRole('alert')).toContainText('não existe');
  await input.fill('01/01/9999');await page.getByRole('button',{name:'Gerar minha cruz'}).click();
  await expect(page.getByRole('alert')).toContainText('futuro');
  await page.getByRole('button',{name:'Escolher data no calendário'}).click();
  await page.getByLabel('Data de nascimento no calendário').fill('2000-02-29');
  await page.getByRole('button',{name:'Usar esta data'}).click();
  await expect(input).toHaveValue('29/02/2000');
});
test('cinco pontos, cálculo exato, foco e retorno preservado',async({page})=>{
  await generate(page);
  const values=[['Testa',8,'Ejionilê'],['Nuca',11,'Owarin'],['Fronte direita',10,'Ofun'],['Fronte esquerda',11,'Owarin'],['Centro',10,'Ofun']];
  for(const [position,number,name] of values){
    const button=page.getByRole('button',{name:position+': '+number+', '+name,exact:true});
    await button.focus();await page.keyboard.press('Enter');
    await expect(page.getByRole('heading',{name:number+' · '+name,exact:true})).toBeVisible();
    await expect(page.getByRole('heading',{name:'Como foi calculado'})).toBeVisible();
    if(position==='Centro') await expect(page.locator('.calculations')).toContainText('1 + 3 + 0 + 5 + 1 + 9 + 9 + 9 = 37');
    await page.getByRole('button',{name:'Voltar à cruz',exact:true}).click();
    await expect(button).toBeFocused();
  }
  await expect(page.locator('.result-header')).toContainText('13/05/1999');
  expect(new URL(page.url()).pathname).toBe(project);expect(new URL(page.url()).search).toBe('');expect(new URL(page.url()).hash).toBe('');
});
test('segunda referência e interpretação sem duplicar temas',async({page})=>{
  await generate(page,'11/01/1997');
  await expect(page.locator('[data-point="centro"]')).toContainText('11 Owarin');
  await expect(page.locator('[data-point="direita"]')).toContainText('2 Ejiokô');
  await page.getByRole('button',{name:'Minha leitura',exact:true}).click();
  for(const heading of ['Personalidade e jeito de agir','Forças e desafios','Caminhos no trabalho e nos projetos','Relações e convivência','Caminho espiritual'])
    await expect(page.getByRole('heading',{name:heading,exact:true})).toBeVisible();
  await expect(page.locator('.theme').filter({has:page.getByRole('heading',{name:'Owarin',exact:true})})).toHaveCount(1);
  await expect(page.locator('.theme').filter({has:page.getByRole('heading',{name:'Owarin',exact:true})})).toContainText('Centro, Nuca');
});
test('coluna zero mostra motivo e interpreta apenas pontos independentes',async({page})=>{
  await generate(page,'10/10/2000');
  await expect(page.locator('[data-point="testa"]')).toContainText('Não definido');
  await expect(page.locator('[data-point="centro"]')).toContainText('4 Irossun');
  await page.locator('[data-point="direita"]').click();
  await expect(page.getByRole('heading',{name:'Posição não definida'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'O que esse odu simboliza?'})).toHaveCount(0);
});
test('limpar e recarregar apagam os dados e devolvem foco',async({page})=>{
  await generate(page);
  await page.getByRole('button',{name:'Limpar leitura'}).click();
  await expect(page.getByLabel('Data de nascimento',{exact:true})).toHaveValue('');
  await expect(page.getByLabel('Data de nascimento',{exact:true})).toBeFocused();
  await expect(page.locator('body')).not.toContainText('13/05/1999');
  await generate(page);await page.reload();
  await expect(page.getByLabel('Data de nascimento',{exact:true})).toHaveValue('');
  await expect(page.locator('body')).not.toContainText('13/05/1999');
});
test('PNG real de alta resolução e visualização para salvar manualmente',async({page},testInfo)=>{
  await generate(page);
  const downloadEvent=page.waitForEvent('download');
  await page.getByRole('button',{name:'Salvar imagem'}).click();
  const download=await downloadEvent;
  expect(download.suggestedFilename()).toBe('cruz-de-odus.png');
  const path=testInfo.outputPath('cruz.png');await download.saveAs(path);
  const metadata=await sharp(path).metadata();
  expect(metadata.format).toBe('png');expect(metadata.width).toBe(1800);expect(metadata.height).toBe(2100);
  await expect(page.getByRole('heading',{name:'Sua arte está pronta'})).toBeVisible();
  await expect(page.getByRole('link',{name:'Abrir imagem'})).toHaveAttribute('href',/^blob:/);
});
test('offline permite nova data, detalhes, leitura e exportação',async({page,context})=>{
  await ready(page);
  await context.setOffline(true);
  await page.reload();
  await generate(page,'11/01/1997');
  await page.locator('[data-point="centro"]').click();
  await expect(page.getByRole('heading',{name:'11 · Owarin'})).toBeVisible();
  await page.getByRole('button',{name:'Voltar à cruz',exact:true}).click();
  await page.getByRole('button',{name:'Minha leitura',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Caminho espiritual'})).toBeVisible();
  await page.getByRole('button',{name:'Voltar à cruz',exact:true}).first().click();
  const download=page.waitForEvent('download');await page.getByRole('button',{name:'Salvar imagem'}).click();await download;
});
test('data não causa rede nem grava dados em armazenamento',async({page,context})=>{
  await ready(page);
  const requests:string[]=[];page.on('request',request=>requests.push(request.url()));
  await generate(page);
  await page.locator('[data-point="centro"]').click();
  await page.getByRole('button',{name:'Voltar à cruz',exact:true}).click();
  await page.getByRole('button',{name:'Minha leitura',exact:true}).click();
  const data=await page.evaluate(async()=>{
    const entries=[];
    for(const name of await caches.keys()){
      const cache=await caches.open(name);
      for(const request of await cache.keys()) entries.push(request.url);
    }
    return {local:localStorage.length,session:sessionStorage.length,dbs:await indexedDB.databases(),entries};
  });
  expect(requests).toEqual([]);expect(data.local).toBe(0);expect(data.session).toBe(0);expect(data.dbs).toEqual([]);expect(await context.cookies()).toEqual([]);
  expect(data.entries.every(url=>!url.includes('?')&&!url.includes('1999'))).toBe(true);
  expect(data.entries.every(url=>new URL(url).pathname.startsWith(project))).toBe(true);
});
for(const base of ['/',project]){
  test('manifest, ícones reais e escopo em '+base,async({page})=>{
    await page.goto(base);await ready(page);
    const info=await page.evaluate(async()=>{
      const url=new URL(document.querySelector<HTMLLinkElement>('link[rel="manifest"]')!.href);
      const manifest=await fetch(url).then(r=>r.json());
      const registration=await navigator.serviceWorker.getRegistration(location.href);
      const icons=[];
      for(const icon of manifest.icons) {const blob=await fetch(new URL(icon.src,url)).then(r=>r.blob()); const bitmap=await createImageBitmap(blob); icons.push({width:bitmap.width,height:bitmap.height,type:blob.type,purpose:icon.purpose});}
      return {manifest,scope:registration?.scope,icons};
    });
    expect(info.manifest.lang).toBe('pt-BR');expect(info.manifest.display).toBe('standalone');
    for(const key of ['id','start_url','scope'])expect(info.manifest[key]).toBe('./');
    expect(new URL(info.scope!).pathname).toBe(base);
    expect(info.icons).toEqual([{width:192,height:192,type:'image/png',purpose:'any'},{width:512,height:512,type:'image/png',purpose:'any'},{width:512,height:512,type:'image/png',purpose:'maskable'}]);
  });
}
test('service worker não intercepta outro caminho nem aceita parâmetros',async({page,context})=>{
  await ready(page);await context.setOffline(true);
  const result=await page.evaluate(async()=>{
    const attempt=async(path:string)=>{try{await fetch(path);return true;}catch{return false;}};
    return [await attempt('/vizinho.txt'),await attempt('./index.html?nao-cachear=1')];
  });
  expect(result).toEqual([false,false]);
});
test('instalação tem orientação e respeita eventos do navegador',async({page})=>{
  await page.getByRole('button',{name:'Instalar app'}).click();
  await expect(page.getByRole('dialog')).toContainText('Chrome ou Edge');
  await page.getByRole('button',{name:'Fechar',exact:true}).click();
  await page.evaluate(()=>{
    const event=new Event('beforeinstallprompt',{cancelable:true});
    Object.assign(event,{prompt:async()=>{document.documentElement.dataset.prompted='yes';},userChoice:Promise.resolve({outcome:'dismissed'})});
    window.dispatchEvent(event);
  });
  await page.getByRole('button',{name:'Instalar app'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-prompted','yes');
  await page.evaluate(()=>window.dispatchEvent(new Event('appinstalled')));
  await expect(page.getByRole('button',{name:'Instalar app'})).toHaveCount(0);
});
test('iPhone recebe instrução de instalação e de salvar a imagem',async({browser})=>{
  const context=await browser.newContext({userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1',viewport:{width:390,height:844}});
  const page=await context.newPage();await page.goto('http://127.0.0.1:4173'+project);
  await page.getByRole('button',{name:'Instalar app'}).click();
  await expect(page.getByRole('dialog')).toContainText('Safari');
  await expect(page.getByRole('dialog')).toContainText('Adicionar à Tela de Início');
  await page.getByRole('button',{name:'Fechar',exact:true}).click();
  await generate(page);await page.getByRole('button',{name:'Salvar imagem'}).click();
  await expect(page.getByRole('link',{name:'Abrir imagem'})).toBeVisible();
  await context.close();
});
test('320px sem sobreposição, captura de celular e nomes legíveis',async({page},testInfo)=>{
  await page.setViewportSize({width:320,height:812});
  await page.screenshot({path:testInfo.outputPath('inicio-mobile.png'),fullPage:true});
  await generate(page);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const boxes=await page.locator('[data-point]').evaluateAll(nodes=>nodes.map(node=>{const r=node.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};}));
  for(const a of boxes)expect(a.w>=44&&a.h>=44).toBe(true);
  for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){
    const a=boxes[i],b=boxes[j];expect(a.x+a.w<=b.x+1||b.x+b.w<=a.x+1||a.y+a.h<=b.y+1||b.y+b.h<=a.y+1).toBe(true);
  }
  await page.screenshot({path:testInfo.outputPath('cruz-mobile.png'),fullPage:true});
});
