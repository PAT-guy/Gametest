// découpe une chaîne en morceaux : [brut] ou [avant, texte, après]
const ATT=/((?:title|alt|aria-label|placeholder)=")([^"]*)(")/g;
exports.map=(t,f)=>t.split(/(<[a-zA-Z\/][^>]*>)/).map((p,i)=>i%2?p.replace(ATT,(m,a,b,c)=>a+one(b,f)+c):one(p,f)).join('');
function one(p,f){const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(p);return /[A-Za-zÀ-ÿœ]{2,}/.test(m[2].replace(/&[a-z]+;/g,''))?m[1]+f(m[2])+m[3]:p;}
