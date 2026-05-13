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
// sharp 会自动根据 outputPath 的文件后缀进行格式推断并执行对应的压缩处理
sharp(resolvedInput)
  .toFile(outputPath)
  .then(info => {
    const originalSize = (fs.statSync(resolvedInput).size / 1024).toFixed(2);
    const newSize = (info.size / 1024).toFixed(2);
    const ratio = (((originalSize - newSize) / originalSize) * 100).toFixed(2);

    console.log(`✅ 压缩执行成功!`);
    console.log(`📦 保存至: ${outputPath}`);
    console.log(`📉 体积变化: ${originalSize} KB -> ${newSize} KB （锐减了 ${ratio}%）`);
  })
  .catch(err => {
    console.error('❌ 压缩过程发生严重异常:', err.message);
  });