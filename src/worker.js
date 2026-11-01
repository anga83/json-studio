self.onmessage = ({data}) => {
  const {id, text, mode, task, query} = data;
  try {
    if (task === 'detect') {
      self.postMessage({id, detected: detectFormat(text, data.hint)});
    } else if (task === 'parse') {
      const result = mode === 'jsonl' ? parseLines(text) : parseOne(text);
      self.postMessage({id, result});
    } else if (task === 'search') {
      const matches = [];
      const needle = query.toLocaleLowerCase();
      for (const root of data.roots) walk(root.value, root.path, root.label, (value,path,label) => {
        if (String(label).toLocaleLowerCase().includes(needle) || scalar(value).toLocaleLowerCase().includes(needle)) matches.push({path,label,preview:preview(value)});
      });
      self.postMessage({id, matches});
    }
  } catch (error) { self.postMessage({id, error: String(error)}); }
};
function detectFormat(text,hint='json'){try{JSON.parse(text);return 'json'}catch{}const lines=text.split(/\r?\n/).filter(line=>line.trim());if(lines.length>1){let valid=0;for(const line of lines){try{JSON.parse(line);valid++}catch{}}if(valid>0)return 'jsonl'}return hint==='jsonl'?'jsonl':'json'}
function parseOne(text){return JSON.parse(text)}
function parseLines(text){const rows=[];let errors=[];const lines=text.split(/\r?\n/);for(let i=0;i<lines.length;i++){const raw=lines[i];if(!raw.trim())continue;try{rows.push({line:i+1,value:JSON.parse(raw)})}catch(e){errors.push({line:i+1,message:e.message})}}return {rows,errors,totalLines:lines.length}}
function scalar(value){return value===null?'null':typeof value==='object'?'':String(value)}
function preview(value){if(typeof value==='string')return JSON.stringify(value.length>100?value.slice(0,100)+'…':value);if(value&&typeof value==='object')return Array.isArray(value)?`Array (${value.length})`:`Object (${Object.keys(value).length})`;return String(value)}
function walk(value,path,label,fn){const stack=[{value,path,label}];while(stack.length){const n=stack.pop();fn(n.value,n.path,n.label);if(n.value&&typeof n.value==='object'){const keys=Object.keys(n.value);for(let i=keys.length-1;i>=0;i--){const key=keys[i],child=n.value[key],seg=Array.isArray(n.value)?`[${key}]`:`.${/^[A-Za-z_$][\w$]*$/.test(key)?key:JSON.stringify(key)}`;stack.push({value:child,path:n.path+seg,label:key})}}}}
