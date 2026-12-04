import {defineConfig} from 'vite';
export default defineConfig({server:{proxy:{'/api':{target:process.env.CRUCIBLE_DEV_API||'http://127.0.0.1:28080',changeOrigin:true,
 headers:{Origin:process.env.CRUCIBLE_DEV_API||'http://127.0.0.1:28080'}}}},
 // Библиотеки меняются реже кода приложения: отдельные чанки остаются в кэше браузера между деплоями.
 build:{rolldownOptions:{output:{codeSplitting:{groups:[
  {name:'vendor-react',test:/node_modules[\\/](react|react-dom|scheduler)[\\/]/,priority:30},
  {name:'vendor-katex',test:/node_modules[\\/]katex[\\/]/,priority:30},
  {name:'vendor-codemirror',test:/node_modules[\\/](@codemirror|@lezer|style-mod|w3c-keyname|crelt)[\\/]/,priority:30},
  {name:'vendor-markdown',test:/node_modules[\\/]/,priority:10},
 ]}}}}});
