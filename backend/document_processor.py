import os
import tempfile
import markdown
from bs4 import BeautifulSoup
from pypdf import PdfReader
from langchain_text_splitters import RecursiveCharacterTextSplitter

def parse_pdf(file_path: str) -> str:
    reader = PdfReader(file_path)
    text = ""
    for page in reader.pages:
        extracted = page.extract_text()
        if extracted:
            text += extracted + "\n"
    return text

def parse_markdown(file_path: str) -> str:
    with open(file_path, "r", encoding="utf-8") as f:
        md_text = f.read()
    # Optional: convert to plain text or just keep markdown.
    # For embeddings, raw markdown is often fine, but we can strip HTML if we want.
    html = markdown.markdown(md_text)
    soup = BeautifulSoup(html, "html.parser")
    return soup.get_text()

def process_file(file_content: bytes, filename: str) -> list[str]:
    # Determine type and extract text
    text = ""
    
    with tempfile.NamedTemporaryFile(delete=False, suffix=os.path.splitext(filename)[1]) as temp_file:
        temp_file.write(file_content)
        temp_path = temp_file.name

    try:
        if filename.lower().endswith('.pdf'):
            text = parse_pdf(temp_path)
        elif filename.lower().endswith('.md') or filename.lower().endswith('.txt'):
            text = parse_markdown(temp_path) if filename.lower().endswith('.md') else open(temp_path, 'r', encoding='utf-8').read()
        else:
            raise ValueError("Unsupported file format. Please upload PDF or Markdown.")
    finally:
        os.remove(temp_path)
        
    if not text.strip():
        raise ValueError("Could not extract any text from the document.")

    # Split into chunks
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
        length_function=len,
        is_separator_regex=False,
    )
    chunks = text_splitter.split_text(text)
    return chunks
