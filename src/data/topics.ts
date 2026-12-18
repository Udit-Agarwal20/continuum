export const topics=[
  ['RAG','Implemented','Retrieve policy passages first, then use them to ground the generated answer.'],
  ['Embeddings','Implemented','Represent each chunk with 384 numbers so related policy passages can be compared.'],
  ['Vector search','Implemented','Search ChromaDB for related passages, then rerank the candidates using matching terms.'],
  ['Language models','Exploring','How can a language model use retrieved evidence and acknowledge a missing answer?'],
  ['Evaluation','Exploring','I’m interested in testing retrieval relevance and whether a response is supported by its sources.'],
  ['Python','Implemented','I used Python and PyPDF to turn the source documents into text for the retrieval pipeline.'],
  ['Responsible AI','Research interest','I’m exploring how privacy, attribution and uncertainty should shape AI-assisted decisions.']
] as const;
