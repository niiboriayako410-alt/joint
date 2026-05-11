// 选择文件夹按钮
document.getElementById('selectFolderBtn').addEventListener('click', async () => {
  const selectBtn = document.getElementById('selectFolderBtn');
  const targetInput = document.getElementById('targetPath');

  selectBtn.disabled = true;
  selectBtn.textContent = '选择中...';

  try {
    const response = await fetch('/api/select-folder');
    const data = await response.json();

    if (data.success) {
      targetInput.value = data.path;
    }
  } catch (error) {
    alert('选择文件夹失败: ' + error.message);
  } finally {
    selectBtn.disabled = false;
    selectBtn.textContent = '选择文件夹';
  }
});

document.getElementById('createForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const fileInput = document.getElementById('excelFile');
  const targetPath = document.getElementById('targetPath').value.trim();
  const submitBtn = document.getElementById('submitBtn');
  const resultDiv = document.getElementById('result');
  const resultContent = document.getElementById('resultContent');

  if (!fileInput.files.length || !targetPath) {
    alert('请选择Excel文件并输入目标路径');
    return;
  }

  // 显示加载状态
  submitBtn.disabled = true;
  submitBtn.textContent = '处理中...';
  resultDiv.classList.remove('hidden');
  resultContent.innerHTML = '<div class="loading">正在处理，请稍候...</div>';

  // 构建表单数据
  const formData = new FormData();
  formData.append('excel', fileInput.files[0]);
  formData.append('targetPath', targetPath);

  try {
    const response = await fetch('/api/create-folders', {
      method: 'POST',
      body: formData
    });

    const data = await response.json();

    if (data.success) {
      let html = `
        <div class="result-item info">
          在 ${data.targetPath} 下找到 ${data.totalFound} 个名称
        </div>
        <div class="result-item success">
          成功创建 ${data.createdCount} 个文件夹
        </div>
      `;

      if (data.created.length > 0) {
        html += '<div class="result-item">已创建: ' + data.created.slice(0, 10).join(', ') +
                (data.created.length > 10 ? ` 等${data.created.length}个` : '') + '</div>';
      }

      if (data.failed.length > 0) {
        html += '<div class="result-item error">跳过 ' + data.failed.length + ' 个 (已存在)</div>';
      }

      resultContent.innerHTML = html;
    } else {
      resultContent.innerHTML = `<div class="result-item error">${data.message}</div>`;
    }

  } catch (error) {
    resultContent.innerHTML = `<div class="result-item error">请求失败: ${error.message}</div>`;
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = '开始创建';
  }
});
