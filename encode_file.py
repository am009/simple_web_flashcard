#!/usr/bin/env python3
"""
简单的文件 Base64 编码工具
读取文件内容并输出 base64 编码结果
"""

import base64
import sys
import os


def encode_file_to_base64(file_path):
    """
    读取文件并返回 base64 编码的字符串

    Args:
        file_path: 文件路径

    Returns:
        base64 编码的字符串
    """
    try:
        with open(file_path, 'rb',encoding='utf-8') as file:
            file_content = file.read()
            encoded = base64.b64encode(file_content).decode('utf-8')
            return encoded
    except FileNotFoundError:
        print(f"错误: 文件 '{file_path}' 不存在", file=sys.stderr)
        sys.exit(1)
    except PermissionError:
        print(f"错误: 没有权限读取文件 '{file_path}'", file=sys.stderr)
        sys.exit(1)
    except Exception as e:
        print(f"错误: {str(e)}", file=sys.stderr)
        sys.exit(1)


def main():
    """主函数"""
    if len(sys.argv) < 2:
        print("用法: python encode_file.py <文件路径>")
        print("示例: python encode_file.py flashcards.csv")
        sys.exit(1)

    file_path = sys.argv[1]

    # 检查文件是否存在
    if not os.path.exists(file_path):
        print(f"错误: 文件 '{file_path}' 不存在", file=sys.stderr)
        sys.exit(1)

    # 编码文件
    encoded_content = encode_file_to_base64(file_path)

    # 输出结果
    print(f"文件: {file_path}")
    print(f"大小: {os.path.getsize(file_path)} 字节")
    print(f"\nBase64 编码结果:")
    print("-" * 60)
    print(encoded_content)
    print("-" * 60)
    print(f"\n编码后长度: {len(encoded_content)} 字符")


if __name__ == "__main__":
    main()
