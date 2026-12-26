'use strict';
const language=new URLSearchParams(location.search).get('lang')==='en'?'en':'ru';
document.documentElement.lang=language;
const english={
    '‹ Оглавление':'‹ Contents','Действия':'Actions','На весь экран':'Full screen','Свернуть':'Collapse',
    'Сортировка':'Sort','Ручной порядок':'Manual order','А → Я':'A → Z','Я → А':'Z → A',
    'Сначала новые':'Newest first','Сначала старые':'Oldest first','Фильтр':'Filter','Все записи':'All entries',
    'Включённые':'Enabled','Выключенные':'Disabled','Избранные':'Favorites','Избранное':'Favorites','В избранное':'Add to favorites',
    'В избранном':'Favorited','Убрать из избранного':'Remove from favorites','Без изображения':'No image',
    'Без ключей':'No keys','Готово':'Done','Развернуть текст':'Expand text','Форматирование':'Formatting',
    'Жирный':'Bold','Курсив':'Italic','Зачёркнутый':'Strikethrough','Маркер':'Highlight','Заголовок':'Heading',
    'Подзаголовок':'Subheading','Список':'List','Цитата':'Quote','Отменить ввод':'Undo typing',
    'Включённых постоянных записей':'Enabled constant entries','Оценка до применения лимитов':'Estimate before budget limits',
    'Поиск':'Search','Описание книги':'Book description','Раскрыть описание':'Show description', 
    'Обложки записей':'Entry covers','Иммерсивный':'Immersive','Классический':'Classic','Компактный':'Compact',
    "Оформление": "Appearance",
    "Для всех лорбуков этого аккаунта": "Applies to all lorebooks in this account",
    "Сбросить": "Reset",
    "Отмена": "Cancel",
    "Сохранить": "Save",
    "Категория": "Category",
    "Название": "Name",
    "Удалить…": "Delete…",
    "Куда перенести записи": "Move entries to",
    "Удалить категорию": "Delete category",
    "Перетаскивайте изображение для выбора области": "Drag to frame the image",
    "Масштаб": "Zoom",
    "Перетащите изображение, чтобы выбрать область.": "Drag the image to adjust the crop.",
    "Заменить": "Replace",
    "Применить": "Apply",
    "Новая запись": "New entry",
    "Создать": "Create",
    "Удалить эту запись?": "Delete this entry?",
    "Удалить": "Delete",
    "В другой лорбук": "To another lorebook",
    "При дублировании оригинал останется в этой книге.": "Duplicating keeps the original in this book.",
    "Дублировать": "Duplicate",
    "Ошибка копирования": "Copy failed",
    "Перенести": "Move",
    "Оглавление": "Contents",
    "Выбрать или кадрировать обложку": "Choose or crop cover",
    "Внешний вид": "Appearance",
    "Добавить описание": "Add a description",
    "Описание книги": "Book description",
    "Сумма содержимого всех записей, включая отключённые. Не расход текущего запроса.": "Total content of all entries, including disabled ones. Not the current prompt size.",
    "Поиск по названию, ключам и тексту": "Search titles, keywords and content",
    "Новая категория": "New category",
    "Название категории": "Category name",
    "В этой книге пока нет записей.": "No entries in this book yet.",
    "Создать запись": "Create entry",
    "Дублировать запись": "Duplicate entry",
    "Удалить запись": "Delete entry",
    "Изменить изображение": "Edit image",
    "Убрать": "Remove",
    "Название записи": "Entry title",
    "По ключам": "Keywords",
    "Всегда в контексте": "Always in context",
    "Ключевые слова": "Keywords",
    "Ключ + Enter": "Keyword + Enter",
    "Содержание": "Content",
    "Расширенные настройки ›": "Advanced settings ›",
    "Копировать старые картинки на диск": "Copy old images to disk",
    "Без категории": "Uncategorized",
    "Токенов: …": "Tokens: …",
    " ток.": " tokens",
    "Токенов: ": "Tokens: ",
    "Подсчёт недоступен": "Count unavailable",
    "Записей: ": "Entries: ",
    " · Категорий: ": " · Categories: ",
    "Переименовать или удалить категорию": "Rename or delete category",
    "Без названия": "Untitled",
    "Включить": "Enable",
    "Отключить": "Disable",
    "Совпадений нет": "No matches",
    " (копия)": " (copy)",
    "Выключена": "Disabled",
    "Включена": "Enabled",
    "Векторы → по ключам": "Vector → Keywords",
    "Нет другой книги": "No other books",
    "Ошибка переноса": "Move failed",
    "Введите уникальное название": "Choose a unique name",
    "Удалить «": "Delete «",
    "Останется раздел «Без категории». Записи сохранятся.": "Entries will stay in Uncategorized.",
    ". Перенести их в категорию:": ". Move them to:",
    "Категория пуста.": "This category is empty.",
    "Изображение недоступно": "Image unavailable",
    "Обложка": "Cover",
    "Изменить": "Edit",
    "Добавить изображение": "Add image",
    "Не удалось открыть изображение": "Could not open image",
    "Обложка лорбука": "Book cover",
    "Изображение записи": "Entry image",
    "Не удалось сохранить изображение": "Could not save image",
    "Векторная активация": "Vector activation",
    "Кружок": "Solid circle",
    "Кольцо": "Ring",
    "Ключ": "Key",
    "Булавка": "Pin",
    "Бесконечность": "Infinity",
    "Контурная звезда": "Outlined star",
    "Закрашенная звезда": "Filled star",
    "Контурное сердце": "Outlined heart",
    "Закрашенное сердце": "Filled heart",
    "Цвет · ": "Color · "
};
const tr=key=>language==='en'?english[key]??key:key;
// Translate the static template before loading any user data.
if(language==='en'){
    const nodes=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    while(nodes.nextNode()){
        const node=nodes.currentNode, key=node.data.trim();
        if(Object.hasOwn(english,key)) node.data=node.data.replace(key,english[key]);
    }
    for(const node of document.querySelectorAll('[title],[placeholder],[aria-label]')){
        for(const attr of ['title','placeholder','aria-label']){
            const value=node.getAttribute(attr);
            if(value) node.setAttribute(attr,tr(value));
        }
    }
}
const groupLabel=g=>g.name==='Без категории'?tr(g.name):g.name;

// Native UIDs stay stable when a category changes or a filter hides entries.
let bridge, meta, entries, groups, cur, drag, lastGroup;
let opened = new Set([0,1]);
const el = tag => document.createElement(tag);
const e = () => entries[cur];
const idx = id => groups.findIndex(g => g.ids.includes(id));
const detailsFor = id => meta.items[id] ??= {};
const save = () => bridge.change();
const options = () => groups.map((g,i) => new Option(groupLabel(g),i));

window.initStudio = (api, world, selected, expandOnOpen=false) => {
    bridge = api;
    syncStudioLayout();
    appearance = normalizeAppearance(api.appearance());
    page.dataset.layout=appearance.layout;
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
    desc.value = desc.title = meta.desc || '';
    const readNote=el('button');
    readNote.textContent='⤢';
    readNote.title=tr('Раскрыть описание');
    readNote.onclick=()=>showNote(desc.value);
    desc.after(readNote);
    const checkNote=()=>readNote.hidden=desc.scrollWidth<=desc.clientWidth;
    new ResizeObserver(checkNote).observe(desc.parentElement);
    desc.addEventListener('input',checkNote);
    if(mobile.matches && (expandOnOpen || (selected!=null && entries[selected]))) expandFrame(true);
    displayImage(cover,meta.cover,meta.coverCrop);
    document.body.classList.add('entry');
    show(entries[selected] ? String(selected) : groups.flatMap(g=>g.ids)[0]);
    if(selected==null) openList();
};

// Count each distinct text only once per open book. Discard stale calculations.
const cache = new Map();
let revision = 0, timer;
function measure() {
    const rev = ++revision;
    clearTimeout(timer);
    const records = Object.values(entries);
    const texts = records.map(x => x.content || '');
    fixedTokens.replaceChildren(indicator(1),'…');
    const current = e()?.content || '';
    fixedTokens.title='';
    for (const key of cache.keys()) if (!texts.includes(key)) cache.delete(key);
    total.textContent = tr('Токенов: …');
    writingCount.textContent = count.textContent = '…';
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
            writingCount.textContent = count.textContent = n.toLocaleString(language)+tr(' ток.');
            let sum = 0, fixed=0, active=0;
            for (const [i,text] of texts.entries()) {
                if (rev !== revision) return;
                const size=await tokens(text);
                sum += size;
                if(records[i].constant && !records[i].disable){fixed+=size; active++}
            }
            if (rev !== revision) return;
            fixedTokens.replaceChildren(indicator(1),fixed.toLocaleString(language));
            fixedTokens.title=tr('Включённых постоянных записей')+': '+active+' · '+(sum?Math.round(fixed*100/sum):0)+'% · '+tr('Оценка до применения лимитов');
            total.textContent = tr('Токенов: ')+sum.toLocaleString(language);
        } catch {
            if (rev === revision) fixedTokens.textContent = total.textContent = writingCount.textContent = count.textContent = tr('Подсчёт недоступен');
        }
    },250);
}

function matchesFilter(id,x) {
    switch(filterBy.value){
        case 'enabled': return !x.disable;
        case 'disabled': return !!x.disable;
        case 'always': return !!x.constant;
        case 'keys': return !x.constant && !x.vectorized;
        case 'favorites': return !!meta.items[id]?.favorite;
        case 'noArt': return !meta.items[id]?.image;
        case 'noKeys': return !x.key?.length;
        default: return true;
    }
}
let favoritesOpen=true;
function toggleFavorite(){
    const item=detailsFor(cur);
    if(item.favorite) delete item.favorite;
    else {
        item.favorite=true;
        favoritesOpen=true;
    }
    statusLabel();
    tree();
    save();
}
function tree() {
    const scroll=list.scrollTop, sort=sorting.value;
    const collator=new Intl.Collator(language,{numeric:true,sensitivity:'base'});
    const filtering=!!(q.value.trim() || filterBy.value);
    const term = q.value.trim().toLowerCase();
    stats.textContent = tr('Записей: ')+Object.keys(entries).length+tr(' · Категорий: ')+groups.length;
    list.replaceChildren();
    // Favorites are a view over the same UIDs, never a stored category.
    const favorites=groups.flatMap(g=>g.ids).filter(id=>meta.items[id]?.favorite);
    if(favorites.length && filterBy.value!=='favorites') renderGroup({name:tr('Избранное'),ids:favorites},-1);
    groups.forEach(renderGroup);
    function renderGroup(g,j) {
        const pinned=j===-1;
        const ids = g.ids.filter(id => {
            const x = entries[id];
            return matchesFilter(id,x) && [x.comment,...x.key,x.content].join(' ').toLowerCase().includes(term);
        });
        if (filtering && !ids.length) return;
        if(sort==='az'||sort==='za') ids.sort((a,b)=>(sort==='az'?1:-1)*collator.compare(entries[a].comment||'',entries[b].comment||''));
        if(sort==='new'||sort==='old') ids.sort((a,b)=>(sort==='new'?-1:1)*((meta.items[a]?.createdAt||0)-(meta.items[b]?.createdAt||0)||Number(a)-Number(b)));
        const d=el('details'), s=el('summary'), num=el('span');
        s.textContent=groupLabel(g);
        num.textContent=ids.length;
        d.append(s);
        if(pinned){
            d.className='favorites';
            s.append(num);
            d.open=favoritesOpen;
            d.ontoggle=()=>{if(d.isConnected) favoritesOpen=d.open};
        }else{
            const edit=el('button');
            edit.className='categoryEdit';
            edit.textContent='⋯';
            edit.title=tr('Переименовать или удалить категорию');
            edit.setAttribute('aria-label',edit.title+' «'+groupLabel(g)+'»');
            edit.onclick=ev=>{ev.preventDefault();ev.stopPropagation();editGroup(j)};
            s.append(num,edit);
            d.open=filtering || opened.has(j);
            s.onclick=()=>{if(!filtering) d.open ? opened.delete(j) : opened.add(j)};
            d.ondragover=v=>{v.preventDefault();s.className='drop'};
            d.ondragleave=()=>s.className='';
            d.ondrop=v=>{v.preventDefault();if(drag!=null) move(drag,j);drag=null};
        }
        for (const id of ids) {
            const x=entries[id], b=el('button'), sw=el('button');
            b.textContent=x.comment || tr('Без названия');
            b.prepend(indicator(x.constant?1:x.vectorized?2:0));
            if (id===cur) b.className='active';
            b.onclick=()=>show(id,pinned);
            sw.className='power';
            sw.setAttribute('role','switch');
            sw.setAttribute('aria-checked',String(!x.disable));
            sw.title=x.disable?tr('Включить'):tr('Отключить');
            sw.onclick=v=>{v.stopPropagation();toggle(id)};
            if(x.disable) b.style.opacity='.6';
            b.append(sw);
            b.draggable=!pinned;
            b.ondragstart=v=>{drag=id;v.dataTransfer.setData('text/plain',id)};
            b.ondragend=()=>drag=null;
            d.append(b);
        }
        list.append(d);
    }
    if(!list.children.length) list.textContent=tr('Совпадений нет');
    list.scrollTop=scroll;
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
    gn.value=q.value=filterBy.value='';
    gf.hidden=true;
    opened.add(lastGroup);
    categories();tree();save();
    list.scrollTop=list.scrollHeight;
};
function newRecord() {
    dest.replaceChildren(...options());
    dest.value=lastGroup ?? Math.max(0,idx(cur));
    createDlg.showModal();
}
function add(j,copy=false) {
    const fresh=bridge.create();
    if(!fresh) return;
    const id=String(fresh.uid);
    if(copy) {
        entries[id]={...structuredClone(e()),uid:fresh.uid,comment:e().comment+tr(' (копия)')};
        meta.items[id]=structuredClone(detailsFor(cur));
        delete meta.items[id].favorite;
    } else meta.items[id]={};
    meta.items[id].createdAt=Date.now();
    filterBy.value="";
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
function toggle(id){entries[id].disable=!entries[id].disable;statusLabel();tree();measure();save()}
function statusLabel(){
    const pinned=!!meta.items[cur]?.favorite;
    favoriteBtn.textContent=tr(pinned?'В избранном':'В избранное');
    favoriteBtn.title=tr(pinned?'Убрать из избранного':'В избранное');
    favoriteBtn.setAttribute('aria-pressed',String(pinned));
    powerBtn.textContent=e().disable?tr('Выключена'):tr('Включена');
    powerBtn.classList.toggle('off',!!e().disable);
    powerBtn.setAttribute('aria-pressed',String(!e().disable));
}
function mode(v){
    e().constant=v;
    e().vectorized=false;
    renderMode();tree();measure();save();
}
function renderMode(){
    const v=e().constant;
    normal.classList.toggle('on',!v && !e().vectorized);
    normal.textContent=e().vectorized?tr('Векторы → по ключам'):tr('По ключам');
    normal.prepend(indicator(e().vectorized?2:0));
    always.replaceChildren(indicator(1), tr('Всегда в контексте'));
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
function show(id,fromFavorites=false){
    cur=id;
    empty.hidden=!!e();
    page.hidden=!e();
    if(e()) {
        if(!fromFavorites) opened.add(idx(cur));
        categories();statusLabel();
        entryName.value=e().comment || '';
        bodyText.value=e().content || '';
        chips();renderMode();
        displayImage(hero,meta.items[cur]?.image,meta.items[cur]?.crop);
        page.scrollTop=0;
        openEntry();
    }
    if(!e()) openList();
    tree();measure();
}
function targetBook(){
    toBook.replaceChildren(...bridge.books().map(b=>new Option(b,b)));
    copyBtn.textContent=tr('Дублировать');
    copyBtn.disabled=sendBtn.disabled=!toBook.length;
    sendBtn.textContent=toBook.length?tr('Перенести'):tr('Нет другой книги');
    sendDlg.showModal();
}
async function transfer(copyOnly=false){
    if(sendBtn.disabled || !toBook.value) return;
    const id=cur;
    copyBtn.disabled=toBook.disabled=true;
    sendBtn.disabled=true;
    try {
        await bridge.copyTo(toBook.value,e(),meta.items[cur]);
        sendDlg.close();
        if(copyOnly || id!==cur) return;
        removeCurrent();
        await bridge.flush();
    } catch {if(copyOnly) copyBtn.textContent=tr('Ошибка копирования'); else sendBtn.textContent=tr('Ошибка переноса')}
    finally {copyBtn.disabled=toBook.disabled=sendBtn.disabled=false}
}

let editing;
function editGroup(j) {
    editing=j;
    categoryName.value=groups[j].name;
    categoryName.setCustomValidity('');
    categoryDialog.showModal();
    categoryName.select();
}
categoryName.oninput=()=>categoryName.setCustomValidity('');
categoryForm.onsubmit=event=>{
    event.preventDefault();
    const name=categoryName.value.trim();
    if(!name || groups.some((g,i)=>i!==editing && g.name.toLowerCase()===name.toLowerCase())){
        categoryName.setCustomValidity(tr('Введите уникальное название'));
        return categoryName.reportValidity();
    }
    if(name!==groupLabel(groups[editing])) groups[editing].name=name;
    categoryDialog.close();
    categories();tree();save();
};
deleteGroup.onclick=()=>{
    categoryDialog.close();
    const g=groups[editing];
    dropTitle.textContent=tr('Удалить «')+groupLabel(g)+'»?';
    dropTarget.replaceChildren(...options().filter((_,i)=>i!==editing));
    dropTarget.hidden=!g.ids.length || groups.length===1;
    dropNote.textContent=groups.length===1
        ? tr('Останется раздел «Без категории». Записи сохранятся.')
        : g.ids.length ? tr('Записей: ')+g.ids.length+tr('. Перенести их в категорию:') : tr('Категория пуста.');
    dropDialog.showModal();
};
confirmDrop.onclick=()=>{
    const source=groups[editing];
    if(groups.length===1) source.name='Без категории';
    else {
        const target=groups[Number(dropTarget.value)];
        if(source.ids.length) target.ids.push(...source.ids);
        groups.splice(editing,1);
        opened=new Set([...opened].filter(i=>i!==editing).map(i=>i>editing?i-1:i));
        if(source.ids.length) opened.add(groups.indexOf(target));
    }
    lastGroup=null;
    dropDialog.close();
    categories();tree();save();
};

// Store the framing separately from the original file. Recompute the size on resize.
const frames=new WeakMap();
const clamp=value=>Math.min(1,Math.max(0,value));
function paint(node) {
    const frame=frames.get(node);
    if(!frame || !node.clientWidth || !node.clientHeight) return;
    const {ratio,crop}=frame;
    const w=Math.max(node.clientWidth,node.clientHeight*ratio)*crop.zoom;
    node.style.backgroundSize=w+'px '+(w/ratio)+'px';
    node.style.backgroundPosition=crop.x*100+'% '+crop.y*100+'%';
    frame.dx=w-node.clientWidth;
    frame.dy=w/ratio-node.clientHeight;
}
const resize=new ResizeObserver(items=>items.forEach(item=>paint(item.target)));
for(const node of [cover,hero,cropView]) resize.observe(node);
function installImage(node,img,crop={}) {
    const position={x:clamp(crop.x??.5),y:clamp(crop.y??.5),zoom:Math.min(4,Math.max(1,crop.zoom||1))};
    frames.set(node,{ratio:img.naturalWidth/img.naturalHeight,crop:position});
    node.style.backgroundImage='url("'+img.src+'")';
    paint(node);
}
async function decode(src) {
    const img=new Image();
    img.src=src;
    await img.decode();
    return img;
}
async function displayImage(node,key,crop) {
    node.dataset.key=key||'';
    frames.delete(node);
    node.style.backgroundImage='none';
    let img;
    try {
        const src=key && await bridge.image(key);
        if(src) img=await decode(src);
    } catch { state.textContent=tr('Изображение недоступно') }
    if(node.dataset.key!==(key||'')) return;
    if(node===cover) cover.textContent=img?'':tr('Обложка');
    else {
        hero.classList.toggle('has',!!img);
        changeArt.textContent=img?tr('Изменить'):tr('Добавить изображение');
    }
    if(node===hero){
        changeArt.title=changeArt.textContent;
        clearArt.title=clearArt.textContent;
    }
    if(img) installImage(node,img,crop);
}

let draftImage, grab;
function chooseFile(book,id){
    const input=el('input');
    input.type='file';
    input.accept='image/png,image/jpeg,image/webp';
    input.onchange=async()=>{
        const file=input.files[0];
        if(!file || !['image/png','image/jpeg','image/webp'].includes(file.type)) return;
        const src=URL.createObjectURL(file);
        try {
            const img=await decode(src);
            if(!book && id!==cur) return URL.revokeObjectURL(src);
            preview(book,id,img,file);
        } catch {
            URL.revokeObjectURL(src);
            state.textContent=tr('Не удалось открыть изображение');
        }
    };
    input.click();
}
async function upload(book){
    const id=cur;
    const key=book?meta.cover:meta.items[id]?.image;
    if(!key) return chooseFile(book,id);
    try {
        const src=await bridge.image(key);
        if(!src) return chooseFile(book,id);
        const img=await decode(src);
        if(book || cur===id) preview(book,id,img,null,book?meta.coverCrop:meta.items[id]?.crop);
    } catch {state.textContent=tr('Не удалось открыть изображение')}
}
function preview(book,id,img,file,crop){
    if(draftImage?.file) URL.revokeObjectURL(draftImage.img.src);
    draftImage={book,id,img,file};
    cropTitle.textContent=book?tr('Обложка лорбука'):tr('Изображение записи');
    if(!cropDialog.open) cropDialog.showModal();
    const ratio=book?cover.clientWidth/cover.clientHeight:hero.clientWidth/(hero.classList.contains('has')?hero.clientHeight:page.dataset.layout==='immersive'?(mobile.matches?Math.max(160,Math.min(205,innerWidth*.43)):Math.max(290,Math.min(410,innerHeight*.34))):Math.max(145,Math.min(255,innerHeight*.22)));
    cropView.style.aspectRatio=String(ratio);
    cropView.style.width=Math.min(book?310:620,Math.max(120,innerHeight-230)*ratio)+'px';
    installImage(cropView,img,crop);
    zoom.value=frames.get(cropView).crop.zoom;
}
replaceImage.onclick=()=>chooseFile(draftImage.book,draftImage.id);
resetCrop.onclick=()=>{installImage(cropView,draftImage.img);zoom.value=1};
zoom.oninput=()=>{frames.get(cropView).crop.zoom=Number(zoom.value);paint(cropView)};
cropView.onpointerdown=event=>{
    cropView.setPointerCapture(event.pointerId);
    grab={x:event.clientX,y:event.clientY,start:{...frames.get(cropView).crop}};
};
cropView.onpointermove=event=>{
    if(!grab || !cropView.hasPointerCapture(event.pointerId)) return;
    const {crop,dx,dy}=frames.get(cropView);
    if(dx>0.1) crop.x=clamp(grab.start.x-(event.clientX-grab.x)/dx);
    if(dy>0.1) crop.y=clamp(grab.start.y-(event.clientY-grab.y)/dy);
    paint(cropView);
};
cropView.onlostpointercapture=()=>grab=null;
cropDialog.onclose=()=>{
    if(draftImage?.file) URL.revokeObjectURL(draftImage.img.src);
    draftImage=null;
    cropView.style.backgroundImage='none';
};
applyCrop.onclick=async()=>{
    const source=draftImage;
    const {book,id,file}=source;
    const crop={...frames.get(cropView).crop};
    applyCrop.disabled=true;
    try {
        const key=file?await bridge.put(file):null;
        if(source!==draftImage) return;
        if(book){
            if(key) meta.cover=key;
            meta.coverCrop=crop;
            displayImage(cover,meta.cover,crop);
        } else {
            const info=detailsFor(id);
            if(key) info.image=key;
            info.crop=crop;
            displayImage(hero,info.image,crop);
        }
        cropDialog.close();
        save();
    } catch {state.textContent=tr('Не удалось сохранить изображение')}
    finally {applyCrop.disabled=false}
};

const defaults={icons:['solid','solid','solid'],colors:['#55d66b','#65acff','#e5a945']};
const modes=[tr('По ключам'),tr('Всегда в контексте'),tr('Векторная активация')];
const shapes={
    circle:'M12 4a8 8 0 1 0 .01 0Z',
    key:'M15.5 2a6.5 6.5 0 1 1-2.8 12.35L10 17H7v3H3v-4l6.65-6.65A6.5 6.5 0 0 1 15.5 2ZM17 7h.1',
    pin:'M14 2l8 8m-9-6-5 5-4 1 10 10 1-4 5-5M9 15l-7 7',
    infinity:'M12 12C8 5 2 5 2 12S8 19 12 12 22 5 22 12 16 19 12 12Z',
    star:'M12 2l3.2 6.5 7.2 1-5.2 5.1 1.2 7.2-6.4-3.4-6.4 3.4 1.2-7.2-5.2-5.1 7.2-1Z',
    heart:'M12 21 3.5 12C-2 5 7 0 12 6 17 0 26 5 20.5 12Z',
};
const symbols={
    solid:['circle',true,tr('Кружок')], ring:['circle',false,tr('Кольцо')],
    key:['key',false,tr('Ключ')], pin:['pin',false,tr('Булавка')],
    infinity:['infinity',false,tr('Бесконечность')],
    star:['star',false,tr('Контурная звезда')], starFill:['star',true,tr('Закрашенная звезда')],
    heart:['heart',false,tr('Контурное сердце')], heartFill:['heart',true,tr('Закрашенное сердце')],
};
const legacyPairs={
    circleRing:['solid','ring'], ringCircle:['ring','solid'],
    pin:['key','pin'], infinity:['key','infinity'],
    star:['star','starFill'], heart:['heart','heartFill'],
};
let appearance=defaults;
function normalizeAppearance(value) {
    return {
        layout:['classic','compact'].includes(value?.layout)?value.layout:'immersive',
        icons:defaults.icons.map((fallback,i)=>{
            const key=value?.icons?.[i] ?? legacyPairs[value?.style]?.[i];
            return Object.hasOwn(symbols,key)?key:fallback;
        }),
        colors:defaults.colors.map((color,i)=>/^#[0-9a-f]{6}$/i.test(value?.colors?.[i])?value.colors[i]:color),
    };
}
function indicator(mode,settings=appearance) {
    const [shape,filled]=symbols[settings.icons[mode]];
    const node=el('span');
    node.className='activation'+['',' blue',' vector'][mode];
    node.title=modes[mode];
    node.setAttribute('role','img');
    node.setAttribute('aria-label',node.title);
    node.style.color=settings.colors[mode];
    node.innerHTML='<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="'+(filled?'currentColor':'none')+'" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+(shape==='circle'?3:2.2)+'"><path d="'+shapes[shape]+'"/></svg>';
    return node;
}
const rows=modes.map((label,i)=>{
    const row=el('div'), head=el('div'), field=el('input'), choices=el('div');
    row.className='symbolRow';
    head.className='row';
    field.type='color';
    field.title=tr('Цвет · ')+label;
    field.setAttribute('aria-label',field.title);
    head.append(el('span'),label,field);
    choices.className='choices';
    choices.setAttribute('role','group');
    choices.setAttribute('aria-label',label);
    for(const [key,[,,name]] of Object.entries(symbols)){
        const button=el('button');
        button.type='button';
        button.title=name;
        button.dataset.icon=key;
        button.setAttribute('aria-label',name);
        button.onclick=()=>{row.dataset.selected=key;previewSymbols()};
        choices.append(button);
    }
    row.append(head,choices);
    samples.append(row);
    return {row,head,field,choices};
});
function readAppearance(){
    return {layout:artLayout.value,icons:rows.map(r=>r.row.dataset.selected),colors:rows.map(r=>r.field.value)};
}
function previewSymbols(){
    const settings=readAppearance();
    rows.forEach(({head,choices},i)=>{
        head.firstChild.replaceWith(indicator(i,settings));
        for(const button of choices.children){
            const key=button.dataset.icon;
            button.setAttribute('aria-pressed',String(key===settings.icons[i]));
            const icons=settings.icons.slice();
            icons[i]=key;
            const glyph=indicator(i,{...settings,icons});
            glyph.removeAttribute('title');
            glyph.setAttribute('aria-hidden','true');
            button.replaceChildren(glyph);
        }
    });
}
function populateSymbols(value){
    rows.forEach(({row,field},i)=>{
        row.dataset.selected=value.icons[i];
        field.value=value.colors[i];
    });
    previewSymbols();
}
appearanceButton.onclick=()=>{artLayout.value=appearance.layout;uiLanguage.value=language;populateSymbols(appearance);appearanceDialog.showModal()};
appearanceForm.oninput=previewSymbols;
resetSymbols.onclick=()=>populateSymbols(defaults);
appearanceForm.onsubmit=event=>{
    event.preventDefault();
    const settings=readAppearance();
    bridge.setAppearance(settings);
    appearance=settings;
    page.dataset.layout=settings.layout;
    tree();
    if(e()) renderMode();
    measure();
    appearanceDialog.close();
    if(uiLanguage.value!==language) bridge.switchLanguage(uiLanguage.value,cur);
};

// Navigation stays in this frame so the search, category state and unsaved edits survive.
const narrowPanel = matchMedia('(max-width:780px)');
const mobile = {matches:false};
const searchHint=q.placeholder;
function syncSearchHint(){q.placeholder=mobile.matches ? tr('Поиск') : searchHint}
let savedScroll=0, wasExpanded=false, pagePosition=0;
function menu(open){
    page.classList.toggle('actionsOpen',open);
    more.setAttribute('aria-expanded',String(open));
}
function openList(){
    menu(false);
    document.body.classList.remove('entry');
    if(mobile.matches) list.scrollTop=savedScroll;
}
function openEntry(){
    if(mobile.matches && !document.body.classList.contains('entry')){
        savedScroll=list.scrollTop;
        if(navigator.userActivation.isActive) expandFrame(true);
    }
    document.body.classList.add('entry');
    menu(false);
}
backList.onclick=openList;
more.onclick=()=>menu(!page.classList.contains('actionsOpen'));
function expandFrame(on){
    const expanded=bridge?.expand?.(on) || false;
    document.body.classList.toggle("full",expanded);
    stretch.textContent=expanded?'×':'⤢';
    stretch.setAttribute('aria-label',tr(expanded?'Свернуть':'На весь экран'));
}
stretch.onclick=()=>expandFrame(!bridge.expanded?.());
function syncStudioLayout(){
    const next=narrowPanel.matches || !!bridge?.mobileHost?.();
    if(next===mobile.matches) return;
    mobile.matches=next;
    document.documentElement.classList.toggle('ls-mobile',next);
    syncSearchHint();
    if(!entries || document.body.classList.contains('writing')) return;
    if(next && ![bodyText,entryName,kw].includes(document.activeElement)) openList();
    if(!next) expandFrame(false);
}
narrowPanel.addEventListener('change',syncStudioLayout);
function writing(on){
    if(on){
        wasExpanded=bridge.expanded?.();
        pagePosition=page.scrollTop;
        writingName.textContent=e().comment || tr('Без названия');
        document.body.classList.add('writing');
        expandFrame(true);
        bodyText.focus({preventScroll:true});
    } else {
        bodyText.blur();
        document.body.classList.remove('writing');
        if(!wasExpanded || !mobile.matches) expandFrame(false);
        page.scrollTop=pagePosition;
        expandText.focus({preventScroll:true});
    }
}
expandText.onclick=()=>writing(true);
done.onclick=()=>writing(false);
document.addEventListener('keydown',ev=>{
    if(document.querySelector('dialog[open]')) return;
    if(ev.key==='Escape'){
        if(document.body.classList.contains('writing')) writing(false);
        else if(mobile.matches && document.body.classList.contains('entry')) openList();
        else if(bridge.expanded?.()) expandFrame(false);
    }
    if(ev.target===bodyText && (ev.ctrlKey||ev.metaKey) && ['b','i'].includes(ev.key.toLowerCase())){
        ev.preventDefault();
        formatBar.children[ev.key.toLowerCase()==='b'?0:1].click();
    }
});
// Use the native undo stack. Only Markdown text goes into World Info.
formatBar.onmousedown=ev=>ev.preventDefault();
formatBar.onclick=ev=>{
    const button=ev.target.closest('button');
    if(!button) return;
    bodyText.focus({preventScroll:true});
    if(button===undoText){document.execCommand('undo');return}
    const {wrap,prefix}=button.dataset, text=bodyText.value;
    let a=bodyText.selectionStart,b=bodyText.selectionEnd, value, start,end;
    if(prefix){
        a=a ? text.lastIndexOf('\n',a-1)+1 : 0;
        const lines=text.slice(a,b).split('\n');
        const remove=lines.every(line=>line.startsWith(prefix));
        value=lines.map(line=>remove?line.slice(prefix.length):prefix+line).join('\n');
        start=end=a+value.length;
    }else{
        const remove=a>=wrap.length && text.slice(a-wrap.length,a)===wrap && text.startsWith(wrap,b);
        value=text.slice(a,b);
        if(remove){a-=wrap.length;b+=wrap.length}
        else value=wrap+value+wrap;
        start=a+(remove?0:wrap.length);
        end=a+value.length-(remove?0:wrap.length);
    }
    bodyText.setSelectionRange(a,b);
    if(!document.execCommand('insertText',false,value)){
        bodyText.setRangeText(value,a,b);
        bodyText.dispatchEvent(new Event('input',{bubbles:true}));
    }
    bodyText.setSelectionRange(start,end);
};
desc.addEventListener('input',()=>desc.title=desc.value);
desc.addEventListener('focus',()=>desc.title=desc.value);
fixedTokens.onclick=()=>showNote(fixedTokens.title);
function showNote(text){
    if(!text) return;
    const dialog=el('dialog'),button=el('button'),note=el('div');
    note.textContent=text;
    note.style.overflowWrap='anywhere';
    button.textContent=tr('Готово');
    button.onclick=()=>dialog.close();
    dialog.onclose=()=>dialog.remove();
    dialog.append(note,button);
    document.body.append(dialog);
    dialog.showModal();
}
