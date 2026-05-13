#!/usr/bin/env node

const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

// 1. 获取命令行传入的文件路径参数 ( process.argv 的第3个元素 )
const inputPath = process.argv[2];

if (!inputPath) {
  console.error('❌ 请提供需要压缩的图片路径！例如: img-comp ./test.png');
  process.exit(1);
}

// 2. 解析为绝对路径，兼容在不同目录下执行的情况
const resolvedInput = path.resolve(process.cwd(), inputPath);

if (!fs.existsSync(resolvedInput)) {
  console.error(`❌ 指定的文件不存在: ${resolvedInput}`);
  process.exit(1);
}

// 3. 构造输出文件名 (原文件同目录追加 .min 标识，保留原有图片格式后缀)
const parsedPath = path.parse(resolvedInput);
const outputPath = path.join(parsedPath.dir, `${parsedPath.name}.min${parsedPath.ext}`);

console.log(`⏳ 正在加载并压缩: ${parsedPath.base} ...`);

// 4. 执行 Sharp 转换流水线
const isGif = parsedPath.ext.toLowerCase() === '.gif';

let sharpInstance;
if (isGif) {
  // 对于 GIF 文件，保留所有动画帧并忽略像素大小限制，设置快速压缩
  sharpInstance = sharp(resolvedInput, {
      animated: true,
      limitInputPixels: false
    })
    // 优化1：限制最大宽度（如录屏 GIF 通常宽度极大，缩小分辨率能呈指数级降低处理时间）
    .resize({
      width: 1080,
      withoutEnlargement: true
    })
    .gif({
      effort: 1, // 最低计算强度（提速）
      colors: 10, // 色彩数（默认 256）。减少调色板颜色能显著减小体积
      // dither: 0.5 // 抖动比例。降低可减小体积，对屏幕录制非常有效
    });
} else {
  // 对于普通图片，sharp 会自动根据文件后缀进行推断压缩
  sharpInstance = sharp(resolvedInput);
}

// 简单的命令行加载动画 (Spinner)
const spinnerFrames = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
let frameIndex = 0;
const loadingTimer = setInterval(() => {
  // \r 使光标回到行首，不停覆盖当前行内容
  process.stdout.write(`\r🔮 正在拼命压缩中，这可能需要一点时间... ${spinnerFrames[frameIndex]}  `);
  frameIndex = (frameIndex + 1) % spinnerFrames.length;
}, 80);

const startTime = Date.now(); // 记录开始时间

sharpInstance
  .toFile(outputPath)
  .then(info => {
    clearInterval(loadingTimer);
    process.stdout.write('\r\x1b[K'); // 执行成功后，清理掉动画占用的那一行

    const endTime = Date.now(); // 记录结束时间
    const timeTaken = ((endTime - startTime) / 1000).toFixed(2); // 计算耗时(秒)

    const originalSize = (fs.statSync(resolvedInput).size / 1024).toFixed(2);
    const newSize = (info.size / 1024).toFixed(2);
    const ratio = (((originalSize - newSize) / originalSize) * 100).toFixed(2);

    console.log(`✅ 压缩执行成功!`);
    console.log(`📦 保存至: ${outputPath}`);
    console.log(`📉 体积变化: ${originalSize} KB -> ${newSize} KB （锐减了 ${ratio}%）`);
    console.log(`⏱️  耗时: ${timeTaken} 秒`);
    process.exit(0);
  })
  .catch(err => {
    clearInterval(loadingTimer);
    process.stdout.write('\r\x1b[K'); // 甚至报错也要清理掉动画行

    console.error('❌ 压缩过程发生严重异常:', err.message);
    process.exit(1);
  }).finally(() => {
    console.log('⏹️ 压缩流程已结束。');
  });