// Markdown stays the document of record. Decorations never serialize DOM or execute HTML.
function createMarkdownEditor(parent, bar, label, onChange) {
    const {EditorState, StateEffect, StateField, EditorView, Decoration, keymap,
        history, historyKeymap, defaultKeymap, undo, parser, Strikethrough}=StudioCM;
    const highlight={resolve:'Highlight',mark:'HighlightMark'};
    const markdown=parser.configure([Strikethrough,{
        defineNodes:['Highlight','HighlightMark'],
        parseInline:[{name:'Highlight',parse(cx,ch,pos){
            if(ch!==61 || cx.char(pos+1)!==61) return -1;
            return cx.addDelimiter(highlight,pos,pos+2,true,true);
        }}]
    }]);
    const inline={StrongEmphasis:'strong',Emphasis:'em',Strikethrough:'strike',Highlight:'mark'};
    const mode=StateEffect.define();
    const source=bar.querySelector('#sourceMode');
    let raw=false;
    function paint(doc){
        if(raw) return {marks:Decoration.none,hidden:Decoration.none};
        const marks=[],hidden=[];
        function hide(a,b){
            if(b>a) hidden.push(Decoration.replace({}).range(a,b));
        }
        markdown.parse(doc.toString()).iterate({enter({name,from,to,node}){
            const line=doc.lineAt(from);
            if(Object.hasOwn(inline,name)){
                const a=node.firstChild,b=node.lastChild;
                if(!a || !b || a.to>=b.from) return;
                hide(from,a.to);
                hide(b.from,to);
                marks.push(Decoration.mark({class:'md-'+inline[name]}).range(a.to,b.from));
            }else if(/^ATXHeading[1-6]$/.test(name)){
                const a=node.firstChild;
                if(a && a.to<line.to){
                    marks.push(Decoration.line({class:'md-h'+name.at(-1)}).range(line.from));
                    hide(a.from,a.to+1);
                }
            }else if(name==='QuoteMark' || (name==='ListMark' && node.parent?.parent?.name==='BulletList')){
                if(doc.sliceString(to,to+1)!==' ') return;
                hide(from,to+1);
                marks.push(Decoration.line({class:name==='QuoteMark'?'md-quote':'md-item'}).range(line.from));
            }
        }});
        return {marks:Decoration.set(marks.concat(hidden),true),hidden:Decoration.set(hidden,true)};
    }
    const display=StateField.define({
        create:state=>paint(state.doc),
        update:(old,tr)=>tr.docChanged || tr.effects.some(e=>e.is(mode)) ? paint(tr.newDoc):old,
        provide:field=>[
            EditorView.decorations.from(field,v=>v.marks),
            EditorView.atomicRanges.of(view=>view.state.field(field).hidden)
        ]
    });
    function state(text){
        return EditorState.create({doc:text,extensions:[
            EditorState.lineSeparator.of(text.includes('\r\n')?'\r\n':'\n'),
            history(),keymap.of([...historyKeymap,...defaultKeymap]),EditorView.lineWrapping,display,
            EditorView.contentAttributes.of({'aria-label':label,spellcheck:'true'}),
            EditorView.updateListener.of(u=>{ if(u.docChanged) onChange(u.state.sliceDoc()) })
        ]});
    }
    const view=new EditorView({parent,state:state('')});
    function format(button){
        const {doc,selection}=view.state;
        let {from,to}=selection.main;
        const {prefix,wrap}=button.dataset;
        let insert,anchor,head;
        if(prefix){
            const end=doc.lineAt(to);
            if(to>from && end.from===to) to--;
            from=doc.lineAt(from).from;
            to=doc.lineAt(to).to;
            const lines=doc.sliceString(from,to).split('\n');
            const remove=lines.every(l=>l.startsWith(prefix));
            insert=lines.map(l=>remove?l.slice(prefix.length):prefix+(/^#+ /.test(prefix)?l.replace(/^#{1,6} /,''):l)).join('\n');
            anchor=head=from+insert.length;
        }else{
            const n=wrap.length;
            const text=doc.sliceString(from,to);
            if(from>=n && doc.sliceString(from-n,from)===wrap && doc.sliceString(to,to+n)===wrap){
                from-=n;to+=n;insert=text;anchor=from;head=from+text.length;
            }else if(text.length>2*n && text.startsWith(wrap) && text.endsWith(wrap)){
                insert=text.slice(n,-n);anchor=from;head=from+insert.length;
            }else{
                insert=wrap+text+wrap;anchor=from+n;head=anchor+text.length;
            }
        }
        view.dispatch({changes:{from,to,insert},selection:{anchor,head},scrollIntoView:true,userEvent:'input.format'});
    }
    bar.onmousedown=ev=>ev.preventDefault();
    bar.onclick=ev=>{
        const button=ev.target.closest('button');
        if(!button) return;
        if(button===source){
            raw=!raw;
            source.setAttribute('aria-pressed',String(raw));
            view.dispatch({effects:mode.of(raw),scrollIntoView:true});
        }else if(button.id==='undoText') undo(view);
        else format(button);
        view.focus();
    };
    return {
        load(text){view.setState(state(text));view.scrollDOM.scrollTop=0},
        focus(){view.focus();view.requestMeasure()},
        blur(){view.contentDOM.blur()},
    };
}
