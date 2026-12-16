self.onmessage = ({data}) => {
  const {id, text, mode, task, query} = data;
  try {
    if (task === 'detect') {
      self.postMessage({id, detected: detectFormat(text, data.hint)});
    } else if (task === 'parse') {
      const parsed = mode === 'jsonl' ? {value:parseLines(text),correctedText:null} : parseOne(text);
      self.postMessage({id, result:parsed.value, correctedText:parsed.corrected?parsed.text:null});
    } else if (task === 'search') {
      const matches = [];
      const needle = query.toLocaleLowerCase();
      for (const root of data.roots) walk(root.value, root.path, root.label, (value,path,label) => {
        if (String(label).toLocaleLowerCase().includes(needle) || scalar(value).toLocaleLowerCase().includes(needle)) matches.push({path,label,preview:preview(value)});
      });
      self.postMessage({id, matches});
    } else if (task === 'diff') {
      const rows = structuralDiff(data.left, data.right, data.includeSame);
      self.postMessage({id, rows});
    }
  } catch (error) { self.postMessage({id, error: String(error)}); }
};
function parseFormatCandidate(text){let originalError;try{return{value:JSON.parse(text),text,corrected:false}}catch(error){originalError=error}const correctedText=text.replace(/\\"/g,'"');if(correctedText!==text){try{return{value:JSON.parse(correctedText),text:correctedText,corrected:true}}catch{}}throw originalError}
function detectFormat(text,hint='json'){try{parseFormatCandidate(text);return 'json'}catch{}try{parseFormatCandidate(`[${text}]`);return 'json'}catch{}const lines=text.split(/\r?\n/).filter(line=>line.trim());if(lines.length>1){let valid=0;for(const line of lines){try{parseFormatCandidate(line);valid++}catch{}}if(valid>0)return 'jsonl'}return hint==='jsonl'?'jsonl':'json'}
function parseOne(text){return parseFormatCandidate(text)}
function parseLines(text){const rows=[];let errors=[];const lines=text.split(/\r?\n/);for(let i=0;i<lines.length;i++){const raw=lines[i];if(!raw.trim())continue;try{rows.push({line:i+1,value:JSON.parse(raw)})}catch(e){errors.push({line:i+1,message:e.message})}}return {rows,errors,totalLines:lines.length}}
function scalar(value){return value===null?'null':typeof value==='object'?'':String(value)}
function preview(value){if(typeof value==='string')return JSON.stringify(value.length>100?value.slice(0,100)+'…':value);if(value&&typeof value==='object')return Array.isArray(value)?`Array (${value.length})`:`Object (${Object.keys(value).length})`;return String(value)}
function walk(value,path,label,fn){const stack=[{value,path,label}];while(stack.length){const n=stack.pop();fn(n.value,n.path,n.label);if(n.value&&typeof n.value==='object'){const keys=Object.keys(n.value);for(let i=keys.length-1;i>=0;i--){const key=keys[i],child=n.value[key],seg=Array.isArray(n.value)?`[${key}]`:`.${/^[A-Za-z_$][\w$]*$/.test(key)?key:JSON.stringify(key)}`;stack.push({value:child,path:n.path+seg,label:key})}}}}
function structuralDiff(left,right,includeSame=false){const rows=[],stack=[{a:left,b:right,path:'$',depth:0,hasA:true,hasB:true}];while(stack.length){const n=stack.pop();if(!n.hasA){rows.push({status:'added',path:n.path,depth:n.depth,left:'',right:JSON.stringify(n.b,null,2)});continue}if(!n.hasB){rows.push({status:'removed',path:n.path,depth:n.depth,left:JSON.stringify(n.a,null,2),right:''});continue}const ao=n.a!==null&&typeof n.a==='object',bo=n.b!==null&&typeof n.b==='object';if(ao&&bo&&Array.isArray(n.a)===Array.isArray(n.b)){const keys=Array.isArray(n.a)?Array.from({length:Math.max(n.a.length,n.b.length)},(_,i)=>i):[...new Set([...Object.keys(n.a),...Object.keys(n.b)])];if(!keys.length&&includeSame)rows.push({status:'same',path:n.path,depth:n.depth,left:JSON.stringify(n.a),right:JSON.stringify(n.b)});for(let i=keys.length-1;i>=0;i--){const key=keys[i],hasA=Object.prototype.hasOwnProperty.call(n.a,key),hasB=Object.prototype.hasOwnProperty.call(n.b,key),part=Array.isArray(n.a)?`[${key}]`:`.${/^[A-Za-z_$][\w$]*$/.test(key)?key:JSON.stringify(key)}`;stack.push({a:n.a[key],b:n.b[key],hasA,hasB,path:n.path+part,depth:n.depth+1})}continue}const same=Object.is(n.a,n.b);if(!same)rows.push({status:'changed',path:n.path,depth:n.depth,left:JSON.stringify(n.a,null,2),right:JSON.stringify(n.b,null,2)});else if(includeSame)rows.push({status:'same',path:n.path,depth:n.depth,left:JSON.stringify(n.a),right:JSON.stringify(n.b)})}return rows}
