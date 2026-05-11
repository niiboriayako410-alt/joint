import React, { useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      const validTypes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-excel'
      ];
      if (validTypes.includes(selectedFile.type)) {
        setFile(selectedFile);
        setError('');
      } else {
        setError('请上传 Excel 文件 (.xlsx 或 .xls)');
        setFile(null);
      }
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setError('');
    setResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post('http://localhost:3001/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.error || '上传失败，请重试');
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async () => {
    try {
      const response = await axios.get('http://localhost:3001/download', {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `folders_${Date.now()}.zip`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setError('下载失败，请重新上传文件');
    }
  };

  return (
    <div className="app">
      <div className="container">
        <h1>Excel 文件夹创建器</h1>
        <p>上传 Excel 文件，根据第一列内容批量创建文件夹</p>

        <div className="upload-area">
          <input
            type="file"
            id="file-input"
            accept=".xlsx,.xls"
            onChange={handleFileChange}
            disabled={uploading}
          />
          <label htmlFor="file-input" className="file-label">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <span>{file ? file.name : '选择或拖拽 Excel 文件'}</span>
          </label>
        </div>

        {error && <div className="error">{error}</div>}

        <button
          className="btn primary"
          onClick={handleUpload}
          disabled={!file || uploading}
        >
          {uploading ? '处理中...' : '生成文件夹'}
        </button>

        {result && (
          <div className="result">
            <div className="success-message">
              成功创建 {result.count} 个文件夹！
            </div>
            <button className="btn secondary" onClick={handleDownload}>
              下载 ZIP 压缩包
            </button>
            <div className="folder-list">
              <h3>已创建的文件夹：</h3>
              <ul>
                {result.folders.map((folder, index) => (
                  <li key={index}>{folder}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
