const sharp=require('sharp'),fs=require('fs'),path=require('path')
const dir=process.argv[2],out=path.join(__dirname,'../assets/images')
fs.mkdirSync(out,{recursive:true})
async function pack(key,id,cols=1,rows=1,width=512,quality=86){
 const file=path.join(dir,fs.readdirSync(dir).find(f=>f.startsWith('exec-'+id)))
 const meta=await sharp(file).metadata()
 let w=Math.floor(meta.width/cols),h=Math.floor(meta.height/rows)
 for(let i=0;i<cols*rows;i++){
 const name=key+(rows>1?i:'')
 let pic=sharp(file)
 if(rows>1)pic=pic.extract({left:i%cols*w+2,top:Math.floor(i/cols)*h+2,width:w-4,height:h-4})
 if(name==='title')pic=pic.trim({threshold:8})
 await pic.resize({width,withoutEnlargement:true}).webp({quality}).toFile(path.join(out,name+'.webp'))
 }
}
Promise.all([pack('map','f98ec512',1,1,1536,89),pack('title','289f7392',1,1,840,92),pack('p','2b8ea376',3,4),pack('s','24b9ae64',3,4),pack('w','6d94125b',2,3,640,89),pack('x','ff0213a4',2,2,620)]).then(()=>console.log('Packed',fs.readdirSync(out).length))
