// Isolated visual smoke test: no live API, no production data.
import { createServer } from 'node:http'
import { readFile, mkdir, writeFile, rm } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import assert from 'node:assert/strict'

const require = createRequire(import.meta.url)
const { chromium } = require(join(process.env.MALL_TEST_TOOLS, 'node_modules', 'playwright'))
const raw = JSON.parse(await readFile(new URL('../assets/data/home.json', import.meta.url), 'utf8')).data
const categories = raw.categories.map(c => ({
  id: c.id, name: c.name, slug: c.slug,
  children: (c.children || []).map(x => ({ id: x.id, name: x.name, slug: x.slug })),
}))
const pictures = ['/img/products/p1.png','/img/products/p2.jpg','/img/products/p3.png','/img/products/p4.jpg','/img/products/p5.jpg']
const floors = categories.map((category, i) => {
  const children = category.children
  const supplies = children.flatMap((child, j) => pictures.map((thumb, k) => ({
    id: 10000+i*1000+j*10+k, category_id:child.id, title:child.name+' 测试材料 '+(k+1), thumb,
    price: String(120+k*10), unit:'kg', area:'测试地区', company_name:'测试供应商 '+(i+1),
    refreshed_at:'2026-12-01', stock: 20,
  })))
  return { category, children, supplies, promos: [], promo_code: 'test-floor-'+i,
    companies:Array.from({length:6},(_,j)=>({id:20000+i*10+j,name:'测试企业 '+(i+1)+'-'+(j+1),slug:'test-'+i+'-'+j,logo:pictures[j%5],business:'仅供布局测试的示例企业',area:'测试地区'}))
  }
})
const ads = {
  home_banner:[{id:1,title:'示例广告 · 仅供布局测试',image:'/img/ads/banner1.jpg',link:'/sell'},{id:2,title:'示例广告 2',image:'/img/ads/banner2.jpg',link:'/buy'}],
  home_portal:Array.from({length:3},(_,i)=>({id:10+i,title:'示例展位 '+(i+1),image:'/img/ads/mid'+(i+1)+'.jpg',link:'/ads'})),
  home_right:[],
}
const articles=Array.from({length:12},(_,i)=>({id:500+i,title:'有机硅测试资讯 '+(i+1),summary:'布局测试内容，不代表真实市场信息。',published_at:'2026-12-01',views:100+i}))
const home={categories,floors,ads,banners:ads.home_banner,supplies:floors.flatMap(f=>f.supplies).slice(0,12),
  buys:Array.from({length:12},(_,i)=>({id:600+i,title:'测试求购 '+(i+1),quantity:'100 kg',refreshed_at:'2026-12-01'})),
  articles,rank_articles:articles.slice(0,10),announcements:articles.slice(0,5),links:[],
  quote_products:categories.map((c,i)=>({id:i+1,name:c.name,unit:'元/吨',market:'测试行情',price_avg:10000+i*200,price_min:9900+i*200,price_max:10100+i*200,quoted_on:'2026-12-01',series:Array.from({length:7},(_,j)=>({date:'2026-11-'+(24+j),price_avg:10000+i*200+j*30,price_min:9900+i*200+j*30,price_max:10100+i*200+j*30}))})),
  stats:{companies:48,products:160,categories:8},
}
const api=createServer((req,res)=>{
  res.setHeader('Access-Control-Allow-Origin','*')
  res.setHeader('Content-Type','application/json; charset=utf-8')
  const path=new URL(req.url,'http://127.0.0.1').pathname
  const data=path.endsWith('/home')?home:path.endsWith('/site')?{site_name:'有机硅商城',home_list_carousel:'0'}:[]
  res.end(JSON.stringify({data}))
})
await new Promise((resolve,reject)=>{api.once('error',reject);api.listen(0,'127.0.0.1',resolve)})
const apiBase='http://127.0.0.1:'+api.address().port+'/api/v1'
const url='http://127.0.0.1:3100'
let child,browser
const report=[]
const errors=[]
const output=join(process.cwd(),'homepage-test-output')
await mkdir(output,{recursive:true})
for (const name of ['desktop.png','tablet.png','mobile.png','h5-route.png','report.json']) {
  await rm(join(output,name),{force:true})
}
try {
  // Refuse to use an existing process or kill another application's port.
  const probe=createServer()
  await new Promise((resolve,reject)=>{probe.once('error',reject);probe.listen(3100,'127.0.0.1',()=>probe.close(resolve))})
  child=spawn(process.execPath,['.output/server/index.mjs'],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'3100',NITRO_HOST:'127.0.0.1',NITRO_PORT:'3100',NUXT_PUBLIC_API_BASE:apiBase},
    stdio:['ignore','inherit','inherit']
  })
  let ready=false
  for(let i=0;i<45;i++){
    if(child.exitCode!==null) throw new Error('Nuxt process exited early')
    try{const r=await fetch(url,{signal:AbortSignal.timeout(2500)});if(r.ok && (await r.text()).includes('有机硅商城')){ready=true;break}}catch{}
    await new Promise(r=>setTimeout(r,1000))
  }
  assert(ready,'Nuxt homepage HTTP readiness failed')
  browser=await chromium.launch({headless:true})
  for(const [name,width,height] of [['desktop',1440,900],['tablet',768,1024],['mobile',390,844]]){
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
    await page.route('**/*',route=>{
      const u=new URL(route.request().url())
      return ['127.0.0.1','localhost'].includes(u.hostname)||['data:','blob:'].includes(u.protocol)?route.continue():route.abort()
    })
    page.on('pageerror',e=>errors.push(name+': '+e.message))
    await page.goto(url+'/?pc=1',{waitUntil:'domcontentloaded',timeout:60000})
    await page.locator('.mat-row').first().waitFor({timeout:30000})
    await page.evaluate(()=>document.fonts.ready)
    const counts=await page.evaluate(()=>({
      floors:document.querySelectorAll('.mat-row').length,
      categoryButtons:document.querySelectorAll('.cat-item > button').length,
      banner:document.querySelectorAll('.banner-carousel .img-slide.on').length,
      portalAds:document.querySelectorAll('.cat-detail .prod-card').length,
      promotionLinks:document.querySelectorAll('.mat-side a[href="/ads"]').length,
      navColor:getComputedStyle(document.querySelector('.menu-bar')).backgroundColor,
      overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),
      overflowElements:[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>innerWidth+2&&getComputedStyle(e).position!=='absolute'&&!e.closest('.mat-viewport,.cat-side,.cat-flyout')}).slice(0,15).map(e=>({tag:e.tagName,cls:String(e.className).slice(0,100),right:Math.round(e.getBoundingClientRect().right)}))
    }))
    await page.screenshot({path:join(output,name+'.png'),fullPage:true,animations:'disabled',timeout:60000})
    const categoryInteractions=[]
    if(name==='mobile'){
      const buttons=page.locator('.cat-item > button')
      assert.equal(await buttons.count(),8)
      for(let i=0;i<8;i++){
        const button=buttons.nth(i)
        await button.scrollIntoViewIfNeeded()
        await button.click({trial:true,timeout:10000})
        const bounds=await button.boundingBox()
        assert(bounds && bounds.x>=-2 && bounds.x+bounds.width<=width+2,'mobile category '+i+' not within viewport')
        await button.click({timeout:10000})
        const expectedLabel=(await button.locator('.cs-label').innerText()).trim()
        assert(expectedLabel,'mobile category '+i+' missing label')
        await page.waitForFunction(({index,label})=>{
          const items=[...document.querySelectorAll('.cat-item')]
          const selected=items.filter(item=>item.classList.contains('on'))
          return selected.length===1 && selected[0]===items[index] &&
            document.querySelector('.cat-detail .cd-title b')?.textContent?.trim()===label
        },{index:i,label:expectedLabel},{timeout:10000})
        categoryInteractions.push({index:i,clicked:true,selected:true,detailLabel:expectedLabel})
      }
      assert.equal(categoryInteractions.length,8)
    }
    report.push({name,width,height,...counts,categoryInteractions})
    await page.close()
  }
  const mobilePage=await browser.newPage({viewport:{width:390,height:844}})
  await mobilePage.route('**/*',route=>{const u=new URL(route.request().url());return ['127.0.0.1','localhost'].includes(u.hostname)||['data:','blob:'].includes(u.protocol)?route.continue():route.abort()})
  await mobilePage.goto(url+'/?mobile=1',{waitUntil:'domcontentloaded'})
  await mobilePage.waitForURL('**/h5/**',{timeout:30000})
  await mobilePage.screenshot({path:join(output,'h5-route.png'),fullPage:true})
  console.log('Existing H5 redirect preserved: '+mobilePage.url())
  await mobilePage.close()
  for(const r of report){
    assert.equal(r.floors,8,r.name+' must retain 8 floors')
    assert.equal(r.categoryButtons,8,r.name+' must retain 8 categories')
    assert.equal(r.banner,1,r.name+' banner missing')
    assert.equal(r.portalAds,3,r.name+' portal advertising slots missing')
    assert.equal(r.promotionLinks,8,r.name+' floor promotion entry missing')
    assert.equal(r.navColor,'rgb(16, 46, 80)',r.name+' homepage nav color not applied')
    assert(r.overflow<=2,r.name+' page horizontal overflow '+r.overflow)
  }
  for (const name of ['desktop','tablet','mobile','h5-route']) {
    const png = await readFile(join(output,name+'.png'))
    assert(png.length > 33, name+' screenshot is empty or truncated')
    assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a',name+' invalid PNG signature')
    assert.equal(png.toString('ascii',12,16),'IHDR',name+' missing PNG header')
    assert(png.readUInt32BE(16)>0 && png.readUInt32BE(20)>0,name+' invalid dimensions')
    assert.equal(png.subarray(-12).toString('hex'),'0000000049454e44ae426082',name+' missing PNG end marker')
  }
  assert.equal(errors.length,0,errors.join('\n'))
  console.log('Homepage browser checks passed; isolated fixture only.')
} finally {
  await writeFile(join(output,'report.json'),JSON.stringify({url,fixture:true,report,errors},null,2))
  console.log(JSON.stringify({fixture:true,report,errors}))
  if(browser) await browser.close()
  if(child&&!child.killed) child.kill()
  api.close()
}
