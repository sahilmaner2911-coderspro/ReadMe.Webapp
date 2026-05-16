import React, { useState } from 'react';
import { Search, Send } from 'lucide-react';

const QueryInterface = ({ onQuery, response, isQuerying }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim() && !isQuerying) {
      onQuery(query);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="query-container">
      <form onSubmit={handleSubmit} className="query-input-wrapper">
        <Search className="search-icon" size={20} />
        <input 
          type="text" 
          className="query-input" 
          placeholder="Ask a question about the document..." 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isQuerying}
        />
        <button 
          type="submit" 
          className="submit-btn" 
          disabled={!query.trim() || isQuerying}
        >
          {isQuerying ? 'Searching...' : 'Send'}
        </button>
      </form>

      <div className="response-area glass-panel">
        {isQuerying ? (
          <div className="response-placeholder">
            <div className="loading-spinner"></div>
            <span style={{ marginLeft: '10px' }}>Analyzing document...</span>
          </div>
        ) : response ? (
          <div className="response-content">
            <div dangerouslySetInnerHTML={{ __html: response.answer.replace(/\n/g, '<br/>') }} />
            
            {response.sources && response.sources.length > 0 && (
              <div className="sources">
                <h4>Information Sources</h4>
                {response.sources.map((source, index) => (
                  <div key={index} className="source-item" title={source}>
                    {source.substring(0, 100)}...
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="response-placeholder">
            Upload a document and ask a question to see the response here.
          </div>
        )}
      </div>
    </div>
  );
};

export default QueryInterface;
