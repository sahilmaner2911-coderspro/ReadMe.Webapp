import React, { useState, useRef } from 'react';
import { UploadCloud } from 'lucide-react';

const UploadZone = ({ onUpload, isUploading }) => {
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (validateFile(file)) {
        onUpload(file);
      }
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (validateFile(file)) {
        onUpload(file);
      }
    }
  };

  const validateFile = (file) => {
    const validTypes = ['application/pdf', 'text/markdown', 'text/plain'];
    const validExtensions = ['.pdf', '.md', '.txt'];
    const extension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    
    if (validTypes.includes(file.type) || validExtensions.includes(extension)) {
      return true;
    }
    alert('Please upload a PDF or Markdown file.');
    return false;
  };

  const handleClick = () => {
    if (!isUploading) {
      fileInputRef.current.click();
    }
  };

  return (
    <div 
      className={`upload-zone ${isDragActive ? 'drag-active' : ''} ${isUploading ? 'uploading' : ''}`}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={handleClick}
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        style={{ display: 'none' }} 
        accept=".pdf,.md,.txt" 
        disabled={isUploading}
      />
      {isUploading ? (
        <div className="loading-spinner"></div>
      ) : (
        <>
          <UploadCloud className="upload-icon" />
          <h3 className="upload-text">Click or Drag & Drop to Upload</h3>
          <p className="upload-subtext">Supports PDF, MD, TXT (Max 10MB)</p>
        </>
      )}
    </div>
  );
};

export default UploadZone;
