/**
 * 绘画涂鸦应用 - 主要功能实现
 */

// 等待DOM加载完成
document.addEventListener('DOMContentLoaded', function() {
    // 获取画布和上下文
    const canvas = document.getElementById('drawing-canvas');
    const ctx = canvas.getContext('2d');

    // 工具按钮
    const brushTool = document.getElementById('brush-tool');
    const eraserTool = document.getElementById('eraser-tool');
    const clearBtn = document.getElementById('clear-canvas');
    const saveBtn = document.getElementById('save-image');

    // 颜色按钮
    const colorBtns = document.querySelectorAll('.color-btn');
    const colorPicker = document.getElementById('color-picker');

    // 画笔大小
    const brushSizeSlider = document.getElementById('brush-size');
    const sizeCircle = document.getElementById('size-circle');
    const sizeValue = document.getElementById('size-value');

    // 绘画状态
    let isDrawing = false;
    let currentTool = 'brush'; // 'brush' 或 'eraser'
    let currentColor = '#000000';
    let currentSize = 5;
    let lastX = 0;
    let lastY = 0;

    // 初始化画布大小
    function initCanvas() {
        const wrapper = document.querySelector('.canvas-wrapper');
        const wrapperRect = wrapper.getBoundingClientRect();

        // 设置画布大小（留出padding）
        canvas.width = wrapperRect.width - 60;
        canvas.height = wrapperRect.height - 60;

        // 设置画布背景为白色
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 设置画笔样式
        updateBrushStyle();
    }

    // 更新画笔样式
    function updateBrushStyle() {
        ctx.lineWidth = currentSize;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        if (currentTool === 'eraser') {
            ctx.globalCompositeOperation = 'destination-out';
        } else {
            ctx.globalCompositeOperation = 'source-over';
            ctx.strokeStyle = currentColor;
        }
    }

    // 获取鼠标/触摸位置
    function getPosition(e) {
        const rect = canvas.getBoundingClientRect();
        const clientX = e.clientX || (e.touches && e.touches[0].clientX);
        const clientY = e.clientY || (e.touches && e.touches[0].clientY);
        return {
            x: clientX - rect.left,
            y: clientY - rect.top
        };
    }

    // 开始绘画
    function startDrawing(e) {
        // 处理触摸事件
        if (e.type === 'touchstart') {
            e.preventDefault();
        }

        isDrawing = true;
        const pos = getPosition(e);
        lastX = pos.x;
        lastY = pos.y;

        // 画一个点（点击时）
        ctx.beginPath();
        ctx.arc(lastX, lastY, currentSize / 2, 0, Math.PI * 2);

        if (currentTool === 'eraser') {
            ctx.globalCompositeOperation = 'destination-out';
        } else {
            ctx.globalCompositeOperation = 'source-over';
            ctx.fillStyle = currentColor;
        }

        ctx.fill();
        updateBrushStyle();
    }

    // 绘画中
    function draw(e) {
        if (!isDrawing) return;

        // 处理触摸事件
        if (e.type === 'touchmove') {
            e.preventDefault();
        }

        const pos = getPosition(e);

        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();

        lastX = pos.x;
        lastY = pos.y;
    }

    // 停止绘画
    function stopDrawing() {
        isDrawing = false;
        ctx.beginPath();
    }

    // 切换工具
    function setTool(tool) {
        currentTool = tool;

        // 更新按钮状态
        brushTool.classList.toggle('active', tool === 'brush');
        eraserTool.classList.toggle('active', tool === 'eraser');

        // 更新光标样式
        canvas.style.cursor = tool === 'brush' ? 'crosshair' : 'cell';

        updateBrushStyle();
    }

    // 设置颜色
    function setColor(color) {
        currentColor = color;

        // 更新颜色按钮状态
        colorBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.color === color);
        });

        // 更新颜色选择器
        colorPicker.value = color;

        // 如果是橡皮擦模式，切换到画笔模式
        if (currentTool === 'eraser') {
            setTool('brush');
        }

        updateBrushStyle();
    }

    // 设置画笔大小
    function setBrushSize(size) {
        currentSize = parseInt(size);
        sizeValue.textContent = currentSize + 'px';
        sizeCircle.style.width = currentSize + 'px';
        sizeCircle.style.height = currentSize + 'px';
        updateBrushStyle();
    }

    // 清空画布
    function clearCanvas() {
        // 确认对话框
        if (confirm('确定要清空画布吗？此操作不可撤销。')) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
    }

    // 保存图片
    function saveImage() {
        // 创建一个临时的白色背景画布
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = canvas.width;
        tempCanvas.height = canvas.height;
        const tempCtx = tempCanvas.getContext('2d');

        // 填充白色背景
        tempCtx.fillStyle = '#ffffff';
        tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);

        // 绘制原画布内容
        tempCtx.drawImage(canvas, 0, 0);

        // 生成图片数据
        const dataURL = tempCanvas.toDataURL('image/png');

        // 创建下载链接
        const link = document.createElement('a');
        link.download = '我的画作_' + new Date().toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        }).replace(/[/:]/g, '-') + '.png';
        link.href = dataURL;
        link.click();
    }

    // 事件监听器

    // 鼠标事件
    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseout', stopDrawing);

    // 触摸事件（支持移动设备）
    canvas.addEventListener('touchstart', startDrawing, { passive: false });
    canvas.addEventListener('touchmove', draw, { passive: false });
    canvas.addEventListener('touchend', stopDrawing);

    // 工具按钮
    brushTool.addEventListener('click', () => setTool('brush'));
    eraserTool.addEventListener('click', () => setTool('eraser'));

    // 颜色按钮
    colorBtns.forEach(btn => {
        btn.addEventListener('click', () => setColor(btn.dataset.color));
    });

    // 自定义颜色选择器
    colorPicker.addEventListener('change', (e) => setColor(e.target.value));

    // 画笔大小滑块
    brushSizeSlider.addEventListener('input', (e) => setBrushSize(e.target.value));

    // 操作按钮
    clearBtn.addEventListener('click', clearCanvas);
    saveBtn.addEventListener('click', saveImage);

    // 右键菜单 - 使用橡皮擦
    canvas.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        setTool('eraser');
    });

    // 窗口大小改变时重新初始化画布
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            // 保存当前画布内容
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = canvas.width;
            tempCanvas.height = canvas.height;
            tempCanvas.getContext('2d').drawImage(canvas, 0, 0);

            // 重新初始化画布
            initCanvas();

            // 恢复画布内容
            ctx.drawImage(tempCanvas, 0, 0);
        }, 300);
    });

    // 键盘快捷键
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + S 保存
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
            e.preventDefault();
            saveImage();
        }

        // Ctrl/Cmd + Z 清空（带确认）
        if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
            e.preventDefault();
            clearCanvas();
        }

        // B 键切换到画笔
        if (e.key === 'b' || e.key === 'B') {
            setTool('brush');
        }

        // E 键切换到橡皮擦
        if (e.key === 'e' || e.key === 'E') {
            setTool('eraser');
        }
    });

    // 初始化
    initCanvas();
    setBrushSize(5);

    // 页面加载完成提示
    console.log('🎨 绘画涂鸦应用已加载完成！');
    console.log('快捷键：B-画笔 E-橡皮擦 Ctrl+S-保存 Ctrl+Z-清空');
});
