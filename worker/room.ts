export async function room(req:Request,db:D1Database){
 const {key,user,last,msg}=await req.json<any>()
 if(![key,user].every(x=>/^[a-f0-9-]{36}$/.test(x))||JSON.stringify(msg||{}).length>60000)return new Response(null,{status:400})
 const now=Date.now()
 if(msg){
 await db.prepare('INSERT INTO signals(room,sender,stamp,body) VALUES(?,?,?,?)').bind(key,user,now,JSON.stringify(msg)).run()
 if(Math.random()<.05)await db.prepare('DELETE FROM signals WHERE stamp<?').bind(now-3600000).run()
 }
 const rows=await db.prepare('SELECT * FROM signals WHERE room=? AND stamp>? AND id>? ORDER BY id LIMIT 200').bind(key,now-20000,last||0).all()
 return Response.json({now,rows:rows.results})
}
