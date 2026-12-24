'use strict';
// Native UIDs stay stable when a category changes or a filter hides entries.
let bridge, meta, entries, groups, cur, drag, lastGroup;
let opened = new Set([0,1]);
const el = tag => document.createElement(tag);
const e = () => entries[cur];
const idx = id => groups.findIndex(g => g.ids.includes(id));
const detailsFor = id => meta.items[id] ??= {};
const save = () => bridge.change();
const options = () => groups.map((g,i) => new Option(g.name,i));

window.initStudio = (api, world, selected) => {
    bridge = api;
    entries = world.entries;
    meta = world.lorebookStudio ??= {};
    meta.items ??= {};
    groups = meta.groups ??= [];
    const remaining = new Set(Object.keys(entries));
    for (const g of groups) g.ids = g.ids.map(String).filter(id => remaining.delete(id));
    if (remaining.size || !groups.length) {
        let g = groups.find(x => x.name === 'Без категории');
        if (!g) groups.push(g = {name:'Без категории', ids:[]});
        g.ids.push(...remaining);
    }
    bookName.textContent = api.name;
    desc.value = meta.desc || '';
    displayImage(cover,meta.cover);
    show(entries[selected] ? String(selected) : groups.flatMap(g=>g.ids)[0]);
};

// Count each distinct text only once per open book. Discard stale calculations.
const cache = new Map();
let revision = 0, timer;
function measure() {
    const rev = ++revision;
    clearTimeout(timer);
    const texts = Object.values(entries).map(x => x.content || '');
    const current = e()?.content || '';
    for (const key of cache.keys()) if (!texts.includes(key)) cache.delete(key);
    total.textContent = 'Токенов: …';
    count.textContent = '…';
    async function tokens(text) {
        if (!text) return 0;
        if (!cache.has(text)) {
            const n = await bridge.tokens(text);
            if (!Number.isFinite(n)) throw Error('tokenizer');
            cache.set(text,n);
        }
        return cache.get(text);
    }
    timer = setTimeout(async () => {
        try {
            const n = await tokens(current);
            if (rev !== revision) return;
            count.textContent = n.toLocaleString('ru')+' ток.';
            let sum = 0;
            for (const text of texts) {
                if (rev !== revision) return;
                sum += await tokens(text);
            }
            if (rev === revision) total.textContent = 'Токенов: '+sum.toLocaleString('ru');
        } catch {
            if (rev === revision) total.textContent = count.textContent = 'Подсчёт недоступен';
        }
    },250);
}

function tree() {
    const term = q.value.trim().toLowerCase();
    stats.textContent = 'Записей: '+Object.keys(entries).length+' · Категорий: '+groups.length;
    list.replaceChildren();
    groups.forEach((g,j) => {
        const ids = g.ids.filter(id => {
            const x = entries[id];
            return [x.comment,...x.key,x.content].join(' ').toLowerCase().includes(term);
        });
        if (term && !ids.length) return;
        const d=el('details'), s=el('summary'), num=el('span');
        s.textContent=g.name;
        num.textContent=ids.length;
        s.append(num);
        d.append(s);
        d.open=!!term || opened.has(j);
        s.onclick=()=>{if(!term) d.open ? opened.delete(j) : opened.add(j)};
        d.ondragover=v=>{v.preventDefault();s.className='drop'};
        d.ondragleave=()=>s.className='';
        d.ondrop=v=>{v.preventDefault();if(drag!=null) move(drag,j);drag=null};
        for (const id of ids) {
            const x=entries[id], b=el('button'), sw=el('button');
            b.textContent=(x.comment || 'Без названия')+(meta.items[id]?.draft?' · черновик':'');
            if (id===cur) b.className='active';
            b.onclick=()=>show(id);
            sw.className='power';
            sw.setAttribute('role','switch');
            sw.setAttribute('aria-checked',String(!x.disable));
            sw.title=x.disable?'Включить':'Отключить';
            sw.onclick=v=>{v.stopPropagation();toggle(id)};
            if(x.disable) b.style.opacity='.6';
            b.append(sw);
            b.draggable=true;
            b.ondragstart=v=>{drag=id;v.dataTransfer.setData('text/plain',id)};
            b.ondragend=()=>drag=null;
            d.append(b);
        }
        list.append(d);
    });
    if(!list.children.length) list.textContent='Совпадений нет';
}
function categories() {
    cat.replaceChildren(...options());
    cat.value=idx(cur);
}
function move(id,j) {
    const source=groups[idx(id)].ids;
    source.splice(source.indexOf(id),1);
    groups[j].ids.push(id);
    opened.add(j);
    categories();tree();save();
}
gf.onsubmit=v=>{
    v.preventDefault();
    const name=gn.value.trim();
    if(!name || groups.some(g=>g.name===name)) return gn.select();
    groups.push({name,ids:[]});
    lastGroup=groups.length-1;
    gn.value=q.value='';
    gf.hidden=true;
    opened.add(lastGroup);
    categories();tree();save();
    list.scrollTop=list.scrollHeight;
};
function newRecord() {
    side.classList.remove('show');
    dest.replaceChildren(...options());
    dest.value=lastGroup ?? Math.max(0,idx(cur));
    createDlg.showModal();
}
function add(j,copy=false) {
    const fresh=bridge.create();
    if(!fresh) return;
    const id=String(fresh.uid);
    if(copy) {
        entries[id]={...structuredClone(e()),uid:fresh.uid,comment:e().comment+' (копия)'};
        meta.items[id]=structuredClone(detailsFor(cur));
    } else meta.items[id]={draft:true};
    lastGroup=null;
    groups[j].ids.push(id);
    q.value='';
    show(id);save();
    list.querySelector('.active')?.scrollIntoView({block:'nearest'});
    entryName.focus();
}
function cloneEntry(){add(idx(cur),true)}
function removeCurrent(){
    const a=groups[idx(cur)].ids;
    a.splice(a.indexOf(cur),1);
    bridge.remove(e().uid);
    delete meta.items[cur];
    q.value='';
    show(a[0] ?? groups.flatMap(g=>g.ids)[0]);
    save();
}
function toggle(id){entries[id].disable=!entries[id].disable;statusLabel();tree();save()}
function statusLabel(){
    powerBtn.textContent=e().disable?'Выключена':'Включена';
    powerBtn.style.color=e().disable?'#ffaeae':'#62dba1';
    draft.textContent=meta.items[cur]?.draft?'Черновик':'В черновики';
    draft.title='Отметка для себя. Не влияет на активацию';
}
function mode(v){
    e().constant=v;
    e().vectorized=false;
    renderMode();save();
}
function renderMode(){
    const v=e().constant;
    normal.classList.toggle('on',!v && !e().vectorized);
    normal.textContent=e().vectorized?'Векторы → по ключам':'По ключам';
    normal.prepend(el('i'));
    always.classList.toggle('on',!!v);
    keyBox.hidden=!!v;
}
function chips(){
    tags.querySelectorAll('button').forEach(b=>b.remove());
    e().key.forEach((k,i)=>{
        const b=el('button');
        b.className='chip';
        b.textContent=k+'  ×';
        b.onclick=()=>{e().key.splice(i,1);chips();tree();save()};
        tags.insertBefore(b,kw);
    });
}
function commit(){
    if(!kw.value.trim() || !e()) return;
    e().key=[...new Set([...e().key,...kw.value.split(',').map(x=>x.trim()).filter(Boolean)])];
    kw.value='';chips();tree();save();
}
kw.onkeydown=v=>{if(['Enter',','].includes(v.key)){v.preventDefault();commit()}};
function show(id){
    cur=id;
    empty.hidden=!!e();
    page.hidden=!e();
    if(e()) {
        opened.add(idx(cur));
        categories();statusLabel();
        entryName.value=e().comment || '';
        bodyText.value=e().content || '';
        chips();renderMode();
        displayImage(hero,meta.items[cur]?.image);
        page.scrollTop=0;
        side.classList.remove('show');
    }
    tree();measure();
}
async function displayImage(node,key){
    node.dataset.key=key||'';
    const src=key ? await bridge.image(key) : '';
    if(node.dataset.key!==(key||'')) return;
    node.style.backgroundImage=src?'url("'+src+'")':'none';
    if(node===cover) cover.textContent=src?'':'Обложка';
    else {
        hero.classList.toggle('has',!!src);
        changeArt.textContent=src?'Изменить':'Добавить изображение';
    }
}
function upload(book){
    const inp=el('input'), id=cur;
    inp.type='file';inp.accept='image/png,image/jpeg,image/webp';
    inp.onchange=async()=>{
        const f=inp.files[0];
        if(!f || !['image/png','image/jpeg','image/webp'].includes(f.type)) return;
        try {
            const key=await bridge.put(f);
            if(book) {meta.cover=key;displayImage(cover,key)}
            else if(entries[id]) {detailsFor(id).image=key;if(id===cur)displayImage(hero,key)}
            save();
        } catch {state.textContent='Не удалось сохранить изображение'}
    };
    inp.click();
}
function targetBook(){
    toBook.replaceChildren(...bridge.books().map(b=>new Option(b,b)));
    sendBtn.disabled=!toBook.length;
    sendBtn.textContent=toBook.length?'Перенести':'Нет другой книги';
    sendDlg.showModal();
}
async function transfer(){
    sendBtn.disabled=true;
    try {
        await bridge.copyTo(toBook.value,e(),meta.items[cur]);
        sendDlg.close();removeCurrent();
        await bridge.flush();
    } catch {sendBtn.textContent='Ошибка переноса'}
    finally {sendBtn.disabled=false}
}
