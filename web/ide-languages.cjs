'use strict';
// Command descriptors only. Never execute untrusted code in the web server.
const languages = Object.freeze({
 c:{file:'main.c',compile:['gcc','main.c','-o','main'],run:['./main']},
 cpp:{file:'main.cpp',compile:['g++','main.cpp','-o','main'],run:['./main']},
 python:{file:'main.py',run:['python3','main.py']},
 javascript:{file:'main.js',run:['node','main.js']},
 java:{file:'Main.java',compile:['javac','Main.java'],run:['java','Main']},
 rust:{file:'main.rs',compile:['rustc','main.rs','-o','main'],run:['./main']},
 go:{file:'main.go',run:['go','run','main.go']},
 ruby:{file:'main.rb',run:['ruby','main.rb']},
 php:{file:'main.php',run:['php','main.php']},
 csharp:{file:'Program.cs',run:['dotnet','run','--no-restore']},
 typescript:{file:'main.ts',compile:['tsc','main.ts'],run:['node','main.js']},
 bash:{file:'main.sh',run:['bash','main.sh']},
 html:{file:'index.html',preview:true},
 css:{file:'style.css',preview:true},
 sql:{file:'main.sql',run:['sqlite3','-batch',':memory:'],sourceAsStdin:true}
});
function descriptor(id){
 if(typeof id!=='string'||!Object.hasOwn(languages,id))throw new Error('Linguagem não suportada');
 return structuredClone(languages[id]);
}
module.exports={descriptor,listLanguages:()=>Object.keys(languages)};
