import React, { useState } from 'react';
import './App.css';

function App() {
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const [selectedFile, setSelectedFile] = useState('');
  const [error, setError] = useState('');

  const handleSelectFile = async () => {
    setError('');
    const response = await window.electronAPI.selectFile();
    if (!response.canceled) {
      setSelectedFile(response.filePath);
    }
  };

  const handleProcess = async () => {
    if (!selectedFile) return;

    setProcessing(true);
    setError('');
    setResult(null);

    try {
      const response = await window.electronAPI.processExcel(selectedFile);

      if (response.success) {
        setResult(response);
      } else {
        setError(response.error || '处理文件失败');
      }
    } catch (err) {
      setError('处理文件失败，请重试');
    } finally {
      setProcessing(false);
    }
  };

  const handleSave = async () => {
    if (!result) return;

    try {
      const response = await window.electronAPI.saveZip(result.folders);

      if (response.success) {
        alert(`文件已保存到：${response.path}\n大小：${(response.size / 1024).toFixed(2)} KB`);
      } else if (!response.canceled) {
        setError(response.error || '保存失败');
      }
    } catch (err) {
      setError('保存失败，请重试');
    }
  };

  return (
    <div className="app">
      <div className="container">
        <h1>📁 Excel 文件夹创建器</h1>
        <p>上传 Excel 文件，根据第一列内容批量创建文件夹</p>

        <div className="file-input-group">
          <div className="selected-file">
            {selectedFile || '未选择文件'}
          </div>
          <button className="btn secondary" onClick={handleSelectFile}>
            选择文件
          </button>
        </div>

        {error && <div className="error">{error}</div>}

        <button
          className="btn primary"
          onClick={handleProcess}
          disabled={!selectedFile || processing}
        >
          {processing ? '处理中...' : '生成文件夹'}
        </button>

        {result && (
          <div className="result">
            <div className="success-message">
              成功创建 {result.count} 个文件夹！
            </div>
            <button className="btn download" onClick={handleSave}>
              保存 ZIP 压缩包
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
