export const projects = [
  { title:'NovaPay', category:'AI / Retrieval', art:'vector', href:'/work/novapay/',
    summary:'A handbook assistant that finds policy text, quotes it and links the answer to a page.' },
  { title:'Chanchal Mehndi Studio', category:'Client work / Web', art:'radial', href:'/work/chanchal-mehndi-studio/',
    summary:'A gallery that carries a bride’s chosen design into her conversation with the artist.' },
] as const;

export const contribution = {
  title:'Node.js #67825', href:'https://github.com/nodejs/node/pull/67825',
  summary:'I corrected the parameter name and changelog for util.isDeepStrictEqual() in the Node.js documentation.',
  status:'Merged / 29 Nov 2026'
};
export const studies = [
  {id:'chladni',title:'Resonance',label:'Physics / Standing waves',art:'resonance',
    summary:'Explore the lines that stay still on a vibrating square plate.',stamp:'Zero set / m 4 n 7'},
  {id:'reaction-diffusion',title:'Emergence',label:'Chemistry / Reaction–diffusion',art:'emergence',
    summary:'Trace the organic patterns that emerge as two substances react and diffuse across a surface.',stamp:'Field / 5000 steps'},
] as const;
export const notes = [
  {title:'How simple equations create complex patterns.',kind:'Experiment',tag:'Gray–Scott / Reaction–diffusion',href:'/notes/how-simple-equations-create-complex-patterns/',
    description:'Start with fourteen seeds. Change one number. Why does a field of dots become a maze?'},
  {title:'What happens inside a RAG pipeline?',kind:'Research note',tag:'AI / Retrieval'},
  {title:'Lessons from building my first client website.',kind:'Build log',tag:'Web / Client work'},
] as const;
export const biography = {
  intro:'I’m an engineering student in Ghaziabad, India. I like building software that lets people see how it works and decide when to trust it.',
  degree:'B.Tech · Computer Science and Engineering',
  education:'Artificial Intelligence and Machine Learning at Hi-Tech Institute of Engineering and Technology, affiliated with AKTU.',
  period:'2025–2029 (expected)',
  skills:'C++, JavaScript, HTML, CSS, Node.js, MongoDB, Git and GitHub. Learning Python.',
  experience:'PyPDF, ChromaDB, React, TypeScript, IndexedDB and Streamlit.',
} as const;
