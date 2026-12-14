const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const {spawn}=require('node:child_process');
const files={'/':['index.html','text/html; charset=utf-8'],'/viewer.js':['viewer.js','text/javascript; charset=utf-8'],'/school.glb':['school.glb','model/gltf-binary']};
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost').pathname; const item=files[url] || (/^\/vendor\/(?:[a-zA-Z]+\/)?[a-zA-Z.]+\.js$/.test(url) ? [url.slice(1),'text/javascript; charset=utf-8'] : null);
  if(!item){res.writeHead(404).end();return;}
  const file=path.join(__dirname,item[0]);
  fs.stat(file,(error,info)=>{
    if(error){res.writeHead(404).end();return;}
    res.writeHead(200,{'Content-Type':item[1],'Content-Length':info.size});
    fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res);
  });
});
server.listen(Number(process.env.SCHOOL_PREVIEW_PORT||0),'127.0.0.1',()=>{
  const url='http://127.0.0.1:'+server.address().port;
  console.log(url);
  if(!process.argv.includes('--no-open'))spawn('explorer.exe',[url],{stdio:'ignore',windowsHide:true}).unref();
});
