import os
from typing import List
from langchain_huggingface import HuggingFaceEmbeddings
import chromadb
from chromadb.config import Settings

# Initialize the embedding model
# We use a fast, local model from HuggingFace
embedding_model = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")

# Initialize ChromaDB client
# Store data locally in the backend/chroma_db directory
db_dir = os.path.join(os.path.dirname(__file__), "chroma_db")
client = chromadb.PersistentClient(path=db_dir)

COLLECTION_NAME = "minirag_documents"

def get_collection():
    return client.get_or_create_collection(name=COLLECTION_NAME)

def clear_collection():
    try:
        client.delete_collection(name=COLLECTION_NAME)
    except Exception:
        pass

def add_chunks(chunks: List[str]):
    if not chunks:
        return

    collection = get_collection()
    
    # Generate embeddings
    embeddings = embedding_model.embed_documents(chunks)
    
    # Create IDs
    ids = [f"chunk_{i}" for i in range(len(chunks))]
    
    # Add to ChromaDB
    collection.add(
        documents=chunks,
        embeddings=embeddings,
        ids=ids
    )

def similarity_search(query: str, top_k: int = 3) -> List[str]:
    collection = get_collection()
    
    if collection.count() == 0:
        return []

    # Generate embedding for the query
    query_embedding = embedding_model.embed_query(query)
    
    # Perform search
    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=top_k
    )
    
    if not results['documents']:
        return []
        
    return results['documents'][0] # Return the first list of documents (since we queried with 1 embedding)
