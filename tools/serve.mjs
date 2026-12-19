import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
const root=process.cwd()
const server=createServer(async(req,res)=>{
  try {
    let path=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
    if(path==='/')path='/index.html'
    const file=resolve(root,'.'+path)
    if(!file.startsWith(root+sep)) throw Error()
    res.writeHead(200,{'Content-Type':({'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'})[extname(file)]||'application/octet-stream','Cache-Control':'no-cache'})
    res.end(await readFile(file))
  } catch { if(!res.headersSent)res.writeHead(404);res.end() }
})
server.listen(Number(process.env.PORT)||4263,'127.0.0.1',()=>{
 console.log('Komorebi is at http://127.0.0.1:'+server.address().port)
})
