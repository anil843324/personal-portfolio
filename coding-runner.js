// Run user code away from the page, with a fresh console and solve() for each case.
// The sandbox gives the worker an opaque origin. Its CSP disallows network connections.
function execute() {
  self.onmessage = ({data:{code,examples}}) => {
    const format = x => {
      if(typeof x==='string') return x;
      try { return JSON.stringify(x,null,2) ?? String(x); } catch { return String(x); }
    };
    const normalized = value => {
      const text = value.replace(/\r\n/g,'\n').trim();
      try {
        const canonical = v=>Array.isArray(v)?v.map(canonical):v && typeof v==='object'
          ?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;
        const parsed=JSON.parse(text);
        return typeof parsed==='string'?parsed:JSON.stringify(canonical(parsed));
      } catch { return text; }
    };
    function run(example) {
      const start=performance.now();
      const lines=[];
      let length=0;
      const capture=(...items)=>{
        const s=items.map(format).join(' ');
        length+=s.length+1;
        if(length>64000 || lines.length>1000) throw Error('Output limit reached.');
        lines.push(s);
      };
      try {
        const logger={log:capture,info:capture,warn:capture,error:capture,debug:capture};
        const result=Function('console','"use strict";\n'+code+(example?'\n;return typeof solve==="function"?solve:null;':''))(logger);
        if (example) {
          if (!result) throw Error('Define a solve(input) function to test examples.');
          lines.length=0;
          const value=result(example.input);
          if (value?.then instanceof Function) throw Error('Use a synchronous solve(input) function.');
          if(value!==undefined) { lines.length=0; capture(value); }
        }
        const actual=lines.join('\n');
        return {actual,printed:!!lines.length,pass:!example || (!!lines.length && normalized(actual)===normalized(example.output)),ms:performance.now()-start};
      } catch(e) {
        return {pass:false,actual:lines.join('\n'),error:String(e).slice(0,2000),ms:performance.now()-start};
      }
    }
    postMessage(examples ? examples.map(run) : [run(null)]);
  };
}
function sandbox() {
  onmessage=({data,ports})=>{
    const port=ports[0];
    let worker;
    function finish(message) {
      worker?.terminate();
      port.postMessage(message);
    }
    try {
      const url=URL.createObjectURL(new Blob([data.program],{type:'text/javascript'}));
      worker=new Worker(url);
      worker.onmessage=e=>finish({cases:e.data});
      worker.onerror=e=>{ e.preventDefault(); finish({error:e.message||'Execution failed'}); };
      worker.postMessage(data.task);
      setTimeout(()=>finish({error:'Execution stopped after 3 seconds. Check for an infinite loop.'}),3000);
    } catch(e) { finish({error:String(e)}); }
  };
}
export function runCode(code,language,examples) {
  if(language==='typescript') {
    if(!window.ts) throw Error('TypeScript is still loading. Check your connection or select JavaScript.');
    const result=window.ts.transpileModule(code,{compilerOptions:{
      target:window.ts.ScriptTarget.ES2017,module:window.ts.ModuleKind.None,strict:true
    },reportDiagnostics:true});
    const diagnostic=(result.diagnostics||[]).find(d=>d.category===window.ts.DiagnosticCategory.Error);
    if(diagnostic) throw new SyntaxError(window.ts.flattenDiagnosticMessageText(diagnostic.messageText,' '));
    code=result.outputText;
  }
  return new Promise((resolve,reject)=>{
    const frame=document.createElement('iframe');
    frame.hidden=true;
    frame.title='Isolated execution';
    frame.sandbox='allow-scripts';
    const {port1,port2}=new MessageChannel();
    const timeout=setTimeout(()=>end({error:'Execution timed out.'}),6000);
    function end({cases,error}) {
      clearTimeout(timeout);
      frame.remove();
      port1.close();
      if(error || !Array.isArray(cases) || cases.length!==(examples?.length||1)) reject(Error(error||'Unexpected result.'));
      else resolve(cases);
    }
    port1.onmessage=event=>end(event.data);
    frame.onload=()=>frame.contentWindow.postMessage({task:{code,examples},program:'('+execute.toString()+')()'},'*',[port2]);
    frame.srcdoc=`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:; connect-src 'none'"><script>(${sandbox.toString()})()</script>`;
    document.body.append(frame);
  });
}
