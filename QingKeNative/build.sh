#!/bin/sh
# 晴课 · 原生液态玻璃外壳 构建脚本
# 需要 macOS + Xcode 27（iOS 27 SDK）。产物是未签名 IPA，用 E-Sign 签名安装。
set -e
cd "$(dirname "$0")"

PROJECT=QingKeNative.xcodeproj
SCHEME=QingKe
CONFIG=Release
BUILD_DIR=build

echo "1/3 清理旧构建"
rm -rf "$BUILD_DIR"

echo "2/3 编译原生外壳（不签名）"
xcodebuild \
  -project "$PROJECT" \
  -scheme "$SCHEME" \
  -configuration "$CONFIG" \
  -destination 'generic/platform=iOS' \
  -sdk iphoneos \
  CODE_SIGNING_ALLOWED=NO \
  CODE_SIGN_IDENTITY="-" \
  BUILD_DIR="$BUILD_DIR" \
  clean build

APP="$BUILD_DIR/Release-iphoneos/QingKe.app"
if [ ! -d "$APP" ]; then
  echo "未找到 $APP"
  exit 1
fi

echo "3/3 打包 unsigned IPA"
cd "$BUILD_DIR"
mkdir -p Payload
rm -rf Payload/QingKe.app
cp -R "$APP" Payload/
rm -f ../QingKe-native-unsigned.ipa
zip -q -r ../QingKe-native-unsigned.ipa Payload
cd ..
echo "完成：$(pwd)/QingKe-native-unsigned.ipa"
echo "把这包用 E-Sign 导入并用 15011220787@163.com 证书签名安装。"
