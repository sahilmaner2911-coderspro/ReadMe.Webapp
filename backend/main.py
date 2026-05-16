import os
from fastapi import FastAPI, UploadFile, File, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from google import genai
from google.genai import types

from document_processor import process_file
from vector_store import add_chunks, similarity_search, clear_collection

app = FastAPI(title="Mini-RAG API")

# Setup CORS for the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class QueryRequest(BaseModel):
    query: str

class QueryResponse(BaseModel):
    answer: str
    sources: list[str]

@app.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    try:
        # Read the file content
        content = await file.read()
        
        # Clear existing collection so we only query the new document
        clear_collection()
        
        # Parse and chunk the document
        chunks = process_file(content, file.filename)
        
        # Add chunks to vector store
        add_chunks(chunks)
        
        return {"message": f"Successfully processed {file.filename} into {len(chunks)} chunks."}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/query", response_model=QueryResponse)
async def query_document(request: QueryRequest):
    query = request.query
    if not query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty.")

    # Retrieve relevant chunks
    relevant_chunks = similarity_search(query, top_k=3)
    
    if not relevant_chunks:
        return QueryResponse(
            answer="I couldn't find any relevant information in the uploaded document to answer your question.",
            sources=[]
        )

    # Construct context
    context = "\n\n---\n\n".join(relevant_chunks)
    
    prompt = f"""You are a helpful assistant. Use ONLY the following context to answer the user's question. 
If the context does not contain the answer, say "I cannot answer this based on the provided document."

Context:
{context}

Question:
{query}

Answer:"""

    # Generate answer using Gemini if API key is present, otherwise fallback
    api_key = os.environ.get("GEMINI_API_KEY")
    if api_key:
        try:
            client = genai.Client(api_key=api_key)
            response = client.models.generate_content(
                model='gemini-2.5-flash',
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=0.1,
                ),
            )
            answer = response.text
        except Exception as e:
            answer = f"[Error using Gemini API: {str(e)}]\n\nBased on the text: {context[:200]}..."
    else:
        # Mock LLM response
        answer = f"Based on the retrieved context, here is the relevant information:\n\n{context}"

    return QueryResponse(answer=answer, sources=relevant_chunks)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
