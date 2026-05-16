import React, { useState } from 'react';
import axios from 'axios';
import UploadZone from './components/UploadZone';
import QueryInterface from './components/QueryInterface';

const API_BASE_URL = 'http://localhost:8000';

function App() {
  const [fileStatus, setFileStatus] = useState(null); // null, 'uploading', 'success', 'error'
  const [statusMessage, setStatusMessage] = useState('');
  const [isQuerying, setIsQuerying] = useState(false);
  const [response, setResponse] = useState(null);

  const handleUpload = async (file) => {
    setFileStatus('uploading');
    setStatusMessage('Uploading and parsing document...');
    setResponse(null);
    
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await axios.post(`${API_BASE_URL}/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setFileStatus('success');
      setStatusMessage(res.data.message || 'Document processed successfully.');
    } catch (error) {
      setFileStatus('error');
      setStatusMessage(error.response?.data?.detail || 'An error occurred during upload.');
      console.error('Upload Error:', error);
    }
  };

  const handleQuery = async (query) => {
    setIsQuerying(true);
    setResponse(null);

    try {
      const res = await axios.post(`${API_BASE_URL}/query`, { query });
      setResponse(res.data);
    } catch (error) {
      setResponse({
        answer: `Error: ${error.response?.data?.detail || 'Failed to get a response.'}`,
        sources: []
      });
      console.error('Query Error:', error);
    } finally {
      setIsQuerying(false);
    }
  };

  return (
    <div className="app-container">
      <header>
        <h1>ReadMe Mini-RAG</h1>
        <p>Chat with your technical documents</p>
      </header>

      <main>
        <section className="glass-panel" style={{ marginBottom: '2rem' }}>
          {fileStatus === 'success' && (
            <div className="status-message status-success">
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
              {statusMessage}
            </div>
          )}
          
          {fileStatus === 'error' && (
            <div className="status-message status-error">
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
              {statusMessage}
            </div>
          )}

          <UploadZone 
            onUpload={handleUpload} 
            isUploading={fileStatus === 'uploading'} 
          />
        </section>

        <section>
          <QueryInterface 
            onQuery={handleQuery} 
            response={response} 
            isQuerying={isQuerying} 
          />
        </section>
      </main>
    </div>
  );
}

export default App;
