import {
    createWorldInfoEntry, deleteWIOriginalDataValue, getWorldEntry,
    loadWorldInfo, saveWorldInfo, setWIOriginalDataValue, showWorldEditor, worldInfoCache,
} from '/scripts/world-info.js';

const byId = id => document.getElementById(id);
const context = () => SillyTavern.getContext();
const languageKey='lorebookStudio.language';
const language=()=>context().accountStorage.getItem(languageKey)==='en'?'en':'ru';
const english={
    "Не удалось записать изображение в Таверну": "Could not upload the image to SillyTavern",
    "Неизвестный формат изображения": "Unsupported image format",
    "Ошибка сохранения файла": "Could not save file",
    "Скопировать все изображения Studio из этого браузера в папку user/images/LorebookStudio текущего аккаунта? Файлов: ": "Copy all Studio images from this browser to user/images/LorebookStudio in the current account? Files: ",
    ". В браузере останутся копии.": ". Browser copies will be kept.",
    "Копирование ": "Copying ",
    "Изображения скопированы в user/images/LorebookStudio": "Images copied to user/images/LorebookStudio",
    "Копировать старые картинки на диск": "Copy old images to disk",
    "Ошибка чтения ": "Could not read ",
    "Книга изменилась вне Studio. Сохранение остановлено.": "Book changed outside Studio. Saving stopped.",
    "Сервер не подтвердил сохранение": "Server did not confirm the save",
    "Сохранение…": "Saving…",
    "Сохранено": "Saved",
    "Не сохранено": "Not saved",
    "Есть изменения": "Unsaved changes",
    "Выберите другую книгу": "Select another book",
    "← Вернуться в Studio": "← Back to Studio",
    "Штатный редактор": "Native editor",
    "Не удалось открыть ": "Could not open ",
    "Не удалось открыть Studio. Возвращаю штатный редактор.": "Could not open Studio. Returning to the native editor."
};
const tr=key=>language()==='en' ? english[key]??key : key;
const names = () => context().getWorldInfoNames();
const current = () => byId('world_editor_select').value === '' ? '' : names()[Number(byId('world_editor_select').value)];
const json = JSON.stringify;
let session, enabled = false, generation = 0;
const images = new Map();

const folder='LorebookStudio';
const legacyKey=/^\d+(?:-\d+){3}$/;
const diskKey=/^\d+(?:-\d+){3}\.(?:png|jpg|webp)$/;
const pathFor=file=>'/user/images/'+folder+'/'+file;
const preference='lorebookStudio.enabled';

function legacy(key) {
    return new Promise((resolve,reject)=>{
        const req=indexedDB.open('LorebookStudioImages');
        req.onupgradeneeded=()=>req.transaction.abort();
        req.onerror=()=>req.error?.name==='AbortError'?resolve([]):reject(req.error);
        req.onsuccess=()=>{
            const db=req.result;
            const tx=db.transaction('images','readonly');
            const store=tx.objectStore('images');
            const result=key?store.get(key):store.getAllKeys();
            tx.onabort=()=>{db.close();reject(tx.error)};
            tx.oncomplete=()=>{db.close();resolve(result.result)};
        };
    });
}
async function request(action,body) {
    const response=await fetch('/api/images/'+action,{
        method:'POST',headers:context().getRequestHeaders(),body:json(body),
    });
    if(!response.ok) throw Error(tr('Не удалось записать изображение в Таверну'));
    return response.json();
}
async function put(file,key=crypto.getRandomValues(new Uint32Array(4)).join('-')) {
    const format=({'image/png':'png','image/jpeg':'jpg','image/webp':'webp'})[file.type];
    if(!format || !legacyKey.test(key)) throw Error(tr('Неизвестный формат изображения'));
    const data=await new Promise((resolve,reject)=>{
        const reader=new FileReader();
        reader.onload=()=>resolve(reader.result.split(',')[1]);
        reader.onerror=()=>reject(reader.error);
        reader.readAsDataURL(file);
    });
    const result=await request('upload',{ch_name:folder,filename:key,format,image:data});
    const filename=key+'.'+format;
    if(!result.path?.endsWith('/'+filename)) throw Error(tr('Ошибка сохранения файла'));
    return filename;
}
let listing;
async function image(key) {
    if(diskKey.test(key)) return pathFor(key);
    if(!legacyKey.test(key)) return '';
    try {
        listing??=request('list',{folder});
        const found=(await listing).find(x=>diskKey.test(x)&&x.startsWith(key+'.'));
        if(found) return pathFor(found);
    } catch {listing=null}
    if(!images.has(key)) {
        const file=await legacy(key);
        if(!file?.size) return '';
        images.set(key,URL.createObjectURL(file));
    }
    return images.get(key);
}
async function copyLegacy(button) {
    const keys=(await legacy()).filter(k=>legacyKey.test(k));
    if(!keys.length || !confirm(tr('Скопировать все изображения Studio из этого браузера в папку user/images/LorebookStudio текущего аккаунта? Файлов: ')+keys.length+tr('. В браузере останутся копии.'))) return;
    button.disabled=true;
    try {
        const files=await request('list',{folder});
        let done=0;
        for(const key of keys) {
            button.textContent=tr('Копирование ')+(++done)+' / '+keys.length;
            if(files.some(x=>diskKey.test(x)&&x.startsWith(key+'.'))) continue;
            const file=await legacy(key);
            if(file?.size) await put(file,key);
        }
        listing=null;
        toastr.success(tr('Изображения скопированы в user/images/LorebookStudio'));
    } catch(error) {toastr.error(error.message)}
    finally {button.disabled=false;button.textContent=tr('Копировать старые картинки на диск')}
}

// Property order is not a change to the book. Array order still matters.
function canonical(value) {
    return JSON.stringify(value,(_,v)=>v && typeof v==='object' && !Array.isArray(v)
        ? Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])) : v);
}

async function read(name) {
    const response=await fetch('/api/worldinfo/get',{
        method:'POST', headers:context().getRequestHeaders(), body:json({name}),cache:'no-store',
    });
    if(!response.ok) throw Error(tr('Ошибка чтения ')+name);
    return response.json();
}

// Check both sides of the native save. Never remove a source before the target is verified.
async function write(name, snapshot, baseline) {
    if(!names().includes(name) || canonical(await read(name))!==canonical(JSON.parse(baseline)))
        throw Error(tr('Книга изменилась вне Studio. Сохранение остановлено.'));
    try {
        await saveWorldInfo(name,structuredClone(snapshot),true);
        if(canonical(await read(name))!==canonical(snapshot)) throw Error(tr('Сервер не подтвердил сохранение'));
    } catch (error) {
        worldInfoCache.delete(name);
        throw error;
    }
}

function syncOriginal(world, base) {
    if(!world.originalData?.entries) return;
    for(const entry of Object.values(world.entries)) {
        const original=base.entries[entry.uid];
        for(const [field,path] of Object.entries({
            comment:'comment',key:'keys',content:'content',constant:'constant',
            vectorized:'extensions.vectorized',disable:'enabled',
        })) {
            if(json(entry[field])!==json(original?.[field]))
                setWIOriginalDataValue(world,entry.uid,path,field==='disable'?!entry.disable:entry[field]);
        }
    }
}

function connect(name,world,frame) {
    const w=frame.contentWindow;
    let baseline=json(world), revision=0, saved=0, pending, timer;
    function status(text) {
        const label=frame.contentDocument?.getElementById('state');
        if(label) label.textContent=text;
    }
    async function flush() {
        clearTimeout(timer);
        if(pending) {await pending;return flush()}
        if(saved===revision) return;
        const rev=revision;
        const snapshot=structuredClone(world);
        syncOriginal(snapshot,JSON.parse(baseline));
        pending=(async()=>{
            status(tr('Сохранение…'));
            await write(name,snapshot,baseline);
            if(snapshot.originalData) world.originalData=snapshot.originalData;
            baseline=json(snapshot);
            saved=rev;
            status(tr('Сохранено'));
        })().catch(error=>{
            status(tr('Не сохранено'));
            toastr.error(error.message,'Lorebook Studio');
            throw error;
        }).finally(()=>{pending=null});
        await pending;
        if(revision!==saved) await flush();
    }
    function change() {
        revision++;
        status(tr('Есть изменения'));
        clearTimeout(timer);
        timer=setTimeout(()=>flush().catch(()=>{}),500);
    }
    const api={
        name, frame, change, flush, image, put,
        // ST's page may be narrower than the World Info drawer.
        mobileHost:()=>window.matchMedia('(max-width: 1000px)').matches || context().isMobile?.() === true,
        expanded:()=>frame.hasAttribute('popover'),
        expand(on){
            if(!frame.showPopover || !frame.isConnected || frame.hidden) return false;
            if(on && !frame.hasAttribute('popover')){
                frame.setAttribute('popover','manual');
                frame.showPopover();
                fitFrame();
            }else if(!on && frame.hasAttribute('popover')){
                if(frame.matches(':popover-open')) frame.hidePopover();
                frame.removeAttribute('popover');
            }
            return frame.hasAttribute('popover');
        },
        async switchLanguage(next,id) {
            await flush();
            if(session!==api) return;
            context().accountStorage.setItem(languageKey,next==='en'?'en':'ru');
            await refresh(id);
        },
        appearance() {
            try { return JSON.parse(context().accountStorage.getItem('lorebookStudio.appearance')) }
            catch { return null }
        },
        setAppearance(value) {
            context().accountStorage.setItem('lorebookStudio.appearance',JSON.stringify(value));
        },
        dirty:()=>revision!==saved,
        tokens:text=>context().getTokenCountAsync(text),
        books:()=>names().filter(x=>x!==name),
        create:()=>createWorldInfoEntry(name,world),
        remove(uid) {
            deleteWIOriginalDataValue(world,uid);
            delete world.entries[uid];
        },
        async copyTo(target,entry,info) {
            if(!api.books().includes(target)) throw Error(tr('Выберите другую книгу'));
            await flush();
            const dest=await read(target);
            const base=json(dest);
            const {uid}=createWorldInfoEntry(target,dest);
            dest.entries[uid]={...structuredClone(entry),uid,displayIndex:Object.keys(dest.entries).length-1};
            const meta=dest.lorebookStudio??={};
            (meta.items??={})[uid]=structuredClone(info||{});
            await write(target,dest,base);
        },
        async advanced(id) {
            await flush();
            if(session!==api) return;
            const native=await loadWorldInfo(name);
            const block=await getWorldEntry(name,native,native.entries[id]);
            if(!block || session!==api) return;
            const pane=document.createElement('div');
            pane.id='ls-native';
            const back=document.createElement('button');
            back.textContent=tr('← Вернуться в Studio');
            back.className='menu_button';
            back.style.width='auto';
            pane.append(back,block[0]);
            api.expand(false);
            frame.before(pane);
            frame.hidden=true;
            block.find('.inline-drawer').first().trigger('inline-drawer-toggle');
            block.find('.inline-drawer-content').first().show();
            back.onclick=()=>refresh(id);
        },
    };
    return api;
}

function applyTheme(frame) {
    const body=frame?.contentDocument?.body;
    if(!body) return;
    const css=getComputedStyle(byId('WorldInfo'));
    const vars={
        '--font':css.fontFamily,
        '--ink':css.color,
        '--panel':css.getPropertyValue('--SmartThemeBlurTintColor').trim() || css.backgroundColor,
        '--accent':css.getPropertyValue('--SmartThemeQuoteColor').trim() || css.color,
        '--base-size':css.fontSize,
    };
    for(const [key,value] of Object.entries(vars)) {
        if(body.style.getPropertyValue(key)!==value) body.style.setProperty(key,value);
    }
    const rgb=css.color.match(/[\d.]+/g)?.slice(0,3).map(Number);
    const scheme=rgb && rgb[0]*.299+rgb[1]*.587+rgb[2]*.114>135?'dark':'light';
    if(body.style.colorScheme!==scheme) body.style.colorScheme=scheme;
}

async function refresh(selected, expandOnOpen=false) {
    const ticket=++generation;
    const old=session;
    if(old) {
        old.frame.inert=true;
        try { await old.flush() }
        catch {
            old.frame.inert=false;
            byId('world_editor_select').value=String(names().indexOf(old.name));
            enabled=true;
            return;
        }
    }
    if(ticket!==generation) return;
    session=null;
    byId('ls-native')?.remove();
    byId('ls-frame')?.remove();
    for(const url of images.values()) URL.revokeObjectURL(url);
    images.clear();
    const name=current();
    byId('ls-toggle').textContent=enabled?tr('Штатный редактор'):'Lorebook Studio';
    byId('WorldInfo').classList.toggle('ls-editing',!!(enabled&&name));
    if(!enabled || !name) {
        if(name) await showWorldEditor(name);
        return;
    }
    let world;
    try {world=await read(name)}
    catch(error) {toastr.error(error.message);enabled=false;return refresh()}
    if(ticket!==generation) return;
    if(!world?.entries) {
        enabled=false;
        toastr.error(tr('Не удалось открыть ')+name);
        return refresh();
    }
    const frame=document.createElement('iframe');
    frame.id='ls-frame';
    frame.title='Lorebook Studio';
    frame.onload=()=>{
        if(ticket!==generation) return;
        try {
            applyTheme(frame);
            session=connect(name,world,frame);
            const copy=frame.contentDocument.getElementById('copyOld');
            if(copy) {
                copy.onclick=()=>copyLegacy(copy).catch(error=>toastr.error(error.message));
                legacy().then(keys=>copy.hidden=!keys.length).catch(()=>{});
            }
            frame.contentWindow.initStudio(session,world,selected,expandOnOpen && frame.getClientRects().length>0);
        } catch(error) {
            console.error(error);
            toastr.error(tr('Не удалось открыть Studio. Возвращаю штатный редактор.'));
            enabled=false;
            refresh();
        }
    };
    frame.src=new URL('./editor.html?v=2.2.0&lang='+language(),import.meta.url).href;
    byId('world_popup_entries_list').before(frame);
}

// An iframe sees its layout viewport, not the space left by the parent keyboard.
function fitFrame(){
    const frame=byId('ls-frame'), view=window.visualViewport;
    if(!frame?.hasAttribute('popover') || !view || view.scale!==1) return;
    frame.style.setProperty('--ls-height',view.height+'px');
    frame.style.setProperty('--ls-top',view.offsetTop+'px');
}

function install() {
    const host=byId('WorldInfo');
    if(!host || byId('ls-toggle')) return;
    const btn=document.createElement('button');
    btn.id='ls-toggle';
    btn.className='menu_button interactable';
    btn.textContent='Lorebook Studio';
    host.querySelector('h3').parentElement.append(btn);
    enabled=context().accountStorage.getItem(preference)!=='off';
    btn.onclick=async()=>{
        enabled=!enabled;
        await refresh(undefined,enabled);
        context().accountStorage.setItem(preference,enabled?'on':'off');
    };
    if(enabled) refresh();
    byId('world_popup_new').parentElement.classList.add('ls-original-tools');
    const style=document.createElement('style');
    style.textContent=`
        #ls-toggle {width:auto;white-space:nowrap;margin-left:auto;padding:4px 10px}
        #WorldInfo.ls-editing .ls-original-tools,
        #WorldInfo.ls-editing #world_popup_entries_list,
        #ls-frame[hidden] {display:none!important}
        #ls-frame, #ls-native {width:100%;height:calc(100dvh - 270px);flex:1 1 auto;min-height:290px;border:0;margin-top:8px;overflow:auto}
        #ls-frame {min-width:0;max-width:100dvw;box-sizing:border-box}
        @media (max-width:1000px) {
            /* ST sizes the nested popup like a second viewport on small screens.
               Constrain it to the drawer's content box, including theme padding. */
            #WorldInfo.ls-editing {box-sizing:border-box;min-width:0;max-width:100dvw;overflow-y:auto}
            #WorldInfo.ls-editing #wi-holder {
                width:auto;min-width:0;max-width:100%;margin-inline:0;box-sizing:border-box;overflow-y:auto;
            }
            #WorldInfo.ls-editing #world_popup {
                width:100%;min-width:0;max-width:100%;height:auto;max-height:none;min-height:0;
                margin:0;box-sizing:border-box;overflow:visible;
            }
            #WorldInfo.ls-editing #world_popup > .flex-container:has(#world_editor_select) {
                flex-wrap:wrap;width:100%;min-width:0;box-sizing:border-box;
            }
            #WorldInfo.ls-editing :is(#world_editor_select,#world_editor_select ~ .select2-container) {
                min-width:0;flex:1 1 7em;max-width:100%;
            }
            #WorldInfo.ls-editing #ls-frame:not([popover]) {
                display:block;flex:none;width:100%;max-width:100%;margin:4px 0 0;
            }
        }
        #ls-frame[popover] {position:fixed;inset:var(--ls-top,0px) 0 auto;margin:0;padding:0;width:100%;height:var(--ls-height,100dvh);min-height:0;max-height:none;max-width:none;background:Canvas}
        #WorldInfo.ls-editing #world_popup {display:flex;flex-direction:column;flex:1;min-height:0}
        #WorldInfo.ls-editing #wi-holder {min-height:0}
    `;
    document.head.append(style);
    jQuery('#world_editor_select').on('change.lorebookStudio',()=>{if(enabled) refresh(undefined,!!host.getClientRects().length && navigator.userActivation?.isActive)});
    // Native handlers capture a copy of the book. Refresh that copy before book operations.
    let replay=false;
    host.addEventListener('click',async event=>{
        const target=event.target.closest('#world_popup_export,#world_popup_name_button,#world_popup_delete,#world_duplicate,#world_create_button,#world_import_button');
        if(!session || replay || !target) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        const active=session;
        try {
            await active.flush();
            if(session!==active || current()!==active.name) return;
            await showWorldEditor(active.name);
            if(session!==active) return;
            replay=true;
            target.click();
        } finally {replay=false}
    },true);
    // Themes can be applied to the body, the root or a custom stylesheet.
    let queued=false;
    const sync=()=>{
        if(queued || !session) return;
        queued=true;
        requestAnimationFrame(()=>{queued=false;applyTheme(session?.frame)});
    };
    const observer=new MutationObserver(sync);
    for(const node of [document.documentElement,document.body,host]) {
        observer.observe(node,{attributes:true,attributeFilter:['style','class']});
    }
    observer.observe(document.head,{subtree:true,childList:true,characterData:true});
    document.addEventListener('transitionend',sync,true);
    document.addEventListener('load',sync,true);
    window.addEventListener('resize',sync);
    // A fixed-width drawer may not propagate viewport changes to its iframe.
    window.addEventListener('resize',()=>session?.frame.contentWindow?.syncStudioLayout?.());
    window.visualViewport?.addEventListener('resize',fitFrame);
    window.visualViewport?.addEventListener('scroll',fitFrame);
    window.addEventListener('beforeunload',event=>{
        if(session?.dirty()){event.preventDefault();event.returnValue=''}
    });
}
jQuery(install);
