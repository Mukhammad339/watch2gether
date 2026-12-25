export function parseCode(raw:string){
 const key=raw.trim().split('#').pop()!.split('!')[0].trim()
 if(/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(key))return key.toLowerCase()
 const short=key.toUpperCase().replace(/[ -]/g,'')
 return /^[A-HJ-NP-Z2-9]{8}$/.test(short)?short:''
}
