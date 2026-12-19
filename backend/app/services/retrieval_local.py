"""Persistent per-user semantic PDF retrieval; OCR fallback for scanned pages."""
import hashlib
from pathlib import Path
from functools import lru_cache
from threading import RLock
from app.core.config import BASE_DIR

lock = RLock()

@lru_cache(maxsize=1)
def collection():
    import chromadb # type: ignore
    from chromadb.utils.embedding_functions import SentenceTransformerEmbeddingFunction # type: ignore
    client = chromadb.PersistentClient(path=str(BASE_DIR / 'storage' / 'chroma'))
    return client.get_or_create_collection('lumilearn_pdf_v1', embedding_function=SentenceTransformerEmbeddingFunction(model_name='all-MiniLM-L6-v2'))

def retrieve(raw, user_id, question):
    import pymupdf # type: ignore
    digest = hashlib.sha256(raw).hexdigest()
    owner = str(user_id)
    key = owner + ':' + digest
    where = {'document_key': key}
    with lock:
        col = collection()
        if not col.get(where=where, limit=1)['ids']:
            docs, ids, metadata = [], [], []
            with pymupdf.open(stream=raw, filetype='pdf') as pdf:
                if len(pdf)>200: raise ValueError('PDF exceeds 200 pages')
                for i,page in enumerate(pdf):
                    text=page.get_text().strip()
                    if not text:
                        text=page.get_text(textpage=page.get_textpage_ocr(language='eng', dpi=150, full=True)).strip()
                    for start in range(0,min(len(text),50000),800):
                        docs.append(text[start:start+1000]); ids.append(f'{key}:{i}:{start}'); metadata.append({'document_key':key,'owner':owner,'page':i+1})
            if not docs: raise ValueError('No readable text found')
            try:
                for i in range(0,len(docs),64): col.upsert(ids=ids[i:i+64],documents=docs[i:i+64],metadatas=metadata[i:i+64])
            except Exception:
                col.delete(where=where); raise
        result=col.query(query_texts=[question],where=where,n_results=5)
        return [(m['page'],t) for m,t in zip(result['metadatas'][0],result['documents'][0])]

def delete_user_documents(user_id):
    with lock:
        if (BASE_DIR/'storage'/'chroma').exists(): collection().delete(where={'owner':str(user_id)})
