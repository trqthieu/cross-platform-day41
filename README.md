# 📘 Bài Tập 3: Cross-Platform Matrix Builds

**Mức độ:** Khó
**Thời gian:** 90-120 phút

---

## 🎯 Mục Tiêu

Build CLI tool cho 3 platforms (Linux, Windows, macOS) và tạo GitHub Release tự động:

1. **Matrix build**: Build trên ubuntu, windows, macos runners
2. **Compression**: Compress binaries trước upload
3. **Checksums**: Generate SHA256 cho mỗi binary
4. **Release**: Download all artifacts, create GitHub release

---

## 📋 Requirements

### Matrix Build Job

**Matrix strategy:**
```yaml
strategy:
  matrix:
    include:
      - os: ubuntu-latest
        target: node20-linux-x64
        artifact_name: cli-linux
        asset_name: mycli-linux-x64

      - os: windows-latest
        target: node20-win-x64
        artifact_name: cli-windows
        asset_name: mycli-win-x64.exe

      - os: macos-latest
        target: node20-macos-x64
        artifact_name: cli-macos
        asset_name: mycli-macos-x64
```

**Steps cho mỗi platform:**

- [x] Checkout code
- [ ] Setup Node.js 20
- [ ] **TODO:** Build executable với pkg
  - Command: `pkg . --targets ${{ matrix.target }} --output ${{ matrix.asset_name }}`
- [ ] **TODO:** Verify build (platform-specific)
  - Linux/Mac: `./${{ matrix.asset_name }}`
  - Windows: `.\${{ matrix.asset_name }}`
  - Hint: Dùng `if: runner.os != 'Windows'` và `if: runner.os == 'Windows'`
- [ ] **TODO:** Compress binary (platform-specific)
  - Linux/Mac: `tar -czf ${{ matrix.asset_name }}.tar.gz ${{ matrix.asset_name }}`
  - Windows: `Compress-Archive -Path ... -DestinationPath ...`
- [ ] **TODO:** Generate SHA256 checksum
  - Linux/Mac: `sha256sum file > file.sha256`
  - Windows: `Get-FileHash -Algorithm SHA256 ...`
- [ ] **TODO:** Upload compressed binary + checksum
  - Name: `${{ matrix.artifact_name }}`
  - Path: Include both `.tar.gz`/`.zip` and `.sha256` files
  - Retention: 7 days

### Release Job

- [ ] Run after builds: `needs: build`
- [ ] **TODO:** Download ALL artifacts
  - No `name` parameter → downloads all
  - Path: `binaries/`
- [ ] Display structure: `ls -R binaries/`
- [ ] Prepare release assets: Copy all files to `release-assets/`
- [ ] Generate combined checksums: `sha256sum * > SHA256SUMS`
- [ ] **TODO:** Create GitHub Release
  - Use `softprops/action-gh-release@v1`
  - Attach all files from `release-assets/`
  - Add download instructions in body

---

## 🧪 Test Local

```bash
# Install pkg globally
npm install -g pkg

# Build for current platform
pkg . --targets node20-linux-x64 --output mycli-linux

# Test binary
./mycli-linux

# Should output:
# CLI Tool v1.0.0
# Platform: linux
# Architecture: x64
# ✅ CLI working correctly!
```

---

## 🚀 Trigger Release

**Workflow chỉ chạy khi push tag:**

```bash
# Tạo và push tag
git tag v1.0.0
git push origin v1.0.0

# Watch workflow
gh run watch

# After complete, check release
gh release view v1.0.0
```

---

## ✅ Verification

Release thành công khi:

1. ✅ 3 build jobs chạy parallel (ubuntu, windows, macos)
2. ✅ Mỗi job upload compressed binary + checksum
3. ✅ Total 3 artifacts (cli-linux, cli-windows, cli-macos)
4. ✅ Release job downloads all artifacts
5. ✅ GitHub Release created với:
   - 3 binaries (Linux .tar.gz, Windows .zip, macOS .tar.gz)
   - 3 individual checksums (.sha256)
   - 1 combined checksum file (SHA256SUMS)
   - Download instructions in release body

---

## 🐛 Troubleshooting

### Lỗi: pkg not found

**Fix trong workflow:**
```yaml
- name: Install pkg
  run: npm install -g pkg
```

### Lỗi: Permission denied khi run binary (Linux/Mac)

**Fix:**
```yaml
- name: Make executable
  run: chmod +x ${{ matrix.asset_name }}
```

### Lỗi: Get-FileHash command not found (Windows)

**Check:** PowerShell có sẵn trên windows-latest runners

### Release không trigger

**Check:**
- Workflow có `on.push.tags: ['v*']`
- Tag format đúng: `v1.0.0` (có prefix `v`)

---

## 💡 Hints

<details>
<summary>Matrix strategy với include</summary>

```yaml
jobs:
  build:
    strategy:
      matrix:
        include:
          - os: ubuntu-latest
            target: node20-linux-x64
            artifact_name: cli-linux
            asset_name: mycli-linux-x64
```

Access variables:
- `${{ matrix.os }}`
- `${{ matrix.target }}`
- `${{ matrix.artifact_name }}`

</details>

<details>
<summary>Platform-specific steps</summary>

```yaml
# For Linux and macOS
- name: Compress (Unix)
  if: runner.os != 'Windows'
  run: tar -czf binary.tar.gz binary

# For Windows only
- name: Compress (Windows)
  if: runner.os == 'Windows'
  run: Compress-Archive -Path binary -DestinationPath binary.zip
```

</details>

<details>
<summary>Download all artifacts</summary>

```yaml
- uses: actions/download-artifact@v4
  with:
    path: binaries/
    # No 'name' = download ALL artifacts
```

Structure:
```
binaries/
├── cli-linux/
│   ├── mycli-linux-x64.tar.gz
│   └── mycli-linux-x64.tar.gz.sha256
├── cli-windows/
│   ├── mycli-win-x64.exe.zip
│   └── mycli-win-x64.exe.zip.sha256
└── cli-macos/
    ├── mycli-macos-x64.tar.gz
    └── mycli-macos-x64.tar.gz.sha256
```

</details>

<details>
<summary>Create GitHub Release</summary>

```yaml
- uses: softprops/action-gh-release@v1
  with:
    files: release-assets/*
    body: |
      ## Downloads

      **Linux:**
      ```bash
      wget https://github.com/${{ github.repository }}/releases/download/${{ github.ref_name }}/mycli-linux-x64.tar.gz
      tar -xzf mycli-linux-x64.tar.gz
      ./mycli-linux-x64
      ```

      **Verify checksum:**
      ```bash
      sha256sum -c SHA256SUMS
      ```
```

</details>

---

## 📚 Tham Khảo

- Cheatsheet: `../../cheatsheet-day41.md`
- Lesson: Section "Áp Dụng Vào Dự Án Thực Tế → Tình Huống 2"
- pkg docs: https://github.com/vercel/pkg
- Release action: https://github.com/softprops/action-gh-release

---

## 🎖️ Bonus Challenges

Sau khi hoàn thành basic requirements:

- [ ] Add Linux ARM64 target (`node20-linux-arm64`)
- [ ] Verify checksums trong workflow before upload
- [ ] Add build date/commit SHA to CLI output
- [ ] Generate changelog automatically
- [ ] Upload to npm registry (binary packages)
