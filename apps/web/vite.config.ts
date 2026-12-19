import {defineConfig} from 'vite';
import {createHash} from 'node:crypto';
import {readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';

// Markdown получает адреса иллюстраций из API. Меняем общую версию только при изменении набора.
function figuresVersion(){
 const hash=createHash('sha256');
 const dir='public/source-figures';
 for(const file of readdirSync(dir,{recursive:true,withFileTypes:true}).filter(f=>f.isFile())
     .map(f=>join(f.parentPath,f.name)).sort()){
  hash.update(file).update(createHash('sha256').update(readFileSync(file)).digest());
 }
 return hash.digest('hex').slice(0,16);
}

export default defineConfig({
 define:{__FIGURES_VERSION__:JSON.stringify(figuresVersion())},
 plugins:[{
  name:'crucible-image-version',enforce:'pre',apply:'build',
  transform(code,id){
   if(!/\/src\/.*\.(tsx?|css)$/.test(id))return;
   return code.replace(/(['"])(\/(?:life|ui-v4|ui-v8)\/[\w.-]+\.(?:webp|svg|jpg|png))\1/g,
     (_,quote,path)=>quote+path+'?v='+createHash('sha256').update(readFileSync('public'+path)).digest('hex').slice(0,16)+quote);
  },
 }],
 server:{proxy:{'/api':{target:process.env.CRUCIBLE_DEV_API||'http://127.0.0.1:28080',changeOrigin:true,
 headers:{Origin:process.env.CRUCIBLE_DEV_API||'http://127.0.0.1:28080'}}}},
 // Библиотеки меняются реже кода приложения: отдельные чанки остаются в кэше браузера между деплоями.
 build:{rolldownOptions:{output:{codeSplitting:{groups:[
  {name:'vendor-react',test:/node_modules[\\/](react|react-dom|scheduler)[\\/]/,priority:30},
  {name:'vendor-katex',test:/node_modules[\\/]katex[\\/]/,priority:30},
  {name:'vendor-codemirror',test:/node_modules[\\/](@codemirror|@lezer|style-mod|w3c-keyname|crelt)[\\/]/,priority:30},
  // Только стек react-markdown: общий шаблон node_modules затянул бы сюда и ленивый Mermaid (~0,9 МБ gzip),
  // а этот чанк грузится на каждой странице. Всё, что не перечислено, Vite делит сам, ленивое остаётся ленивым.
  {name:'vendor-markdown',test:/node_modules[\\/](react-markdown|unified|bail|trough|devlop|extend|is-plain-obj|vfile[^\\/]*|unist-[^\\/]*|mdast-[^\\/]*|hast-[^\\/]*|hastscript|micromark[^\\/]*|remark-[^\\/]*|rehype-[^\\/]*|decode-named-character-reference|character-entities[^\\/]*|character-reference-invalid|is-(alphabetical|alphanumerical|decimal|hexadecimal)|property-information|space-separated-tokens|comma-separated-tokens|html-url-attributes|html-void-elements|web-namespaces|zwitch|ccount|longest-streak|markdown-table|trim-lines|escape-string-regexp|estree-util-[^\\/]*|style-to-js|style-to-object|inline-style-parser|parse5|entities)[\\/]/,priority:10},
 ]}}}}});
